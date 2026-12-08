/*!
 * premium-landing-style · motion.js
 * 零依赖动效运行时：一条 rAF 驱动全部滚动/指针动画。
 * 用法：以 <script src="motion.js" defer> 引入即可，自动初始化，无需调用。
 *
 * 可用钩子（写在 HTML 上即可）：
 *   data-plm-reveal                入场（配 .plm-in）
 *   data-plm-reveal="80"           入场延迟 ms
 *   data-plm-split                 标题逐字/逐词入场
 *   data-plm-parallax="0.16"       视差位移系数（正数向下、负数向上）
 *   data-plm-magnet="0.4"          磁吸强度（0~1，建议 0.2~0.5）
 *   data-plm-tilt                  卡片 3D 倾斜（写 --mx/--my 供光斑用）
 *   data-plm-marquee="26"          跑马灯速度 px/frame
 *   data-plm-count="12800"         数字滚动
 *   data-plm-pin                   pin 容器（配合 .plm-panel 子元素，写 --p）
 *   data-plm-cursor                自定义光标根（子元素 .plm-cursor__dot / __ring）
 *   data-plm-smooth                滚轮平滑滚动（可选，默认关闭）
 *   data-plm-scrub                 视频滚动 scrub（把滚动进度映射到 currentTime，写 --scrub）
 */
(function () {
  'use strict';
  if (window.__plm) return;
  window.__plm = true;

  var mq = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  var reduce = mq('(prefers-reduced-motion: reduce)');
  var fine = mq('(pointer: fine)');
  var root = document.documentElement;

  var raf = window.requestAnimationFrame || function (f) { return setTimeout(function () { f(Date.now()); }, 16); };
  var now = function () { return window.performance && performance.now ? performance.now() : Date.now(); };

  /* ---------- 工具 ---------- */
  function each(sel, fn, scope) { [].forEach.call((scope || document).querySelectorAll(sel), fn); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  /* 弹簧积分：欠阻尼时会有一次轻微回弹（k 刚度、c 阻尼、dt 秒）。
     逐帧调用即可，比 lerp 更有「重量感」，也不依赖任何动画库。 */
  function springStep(pos, vel, target, k, c, dt) {
    var a = (target - pos) * k - vel * c;
    vel += a * dt;
    return [pos + vel * dt, vel];
  }

  /* ---------- 1. 滚动进度 + 视差 + pin，全部进同一条 rAF ---------- */
  var parallaxItems = [];
  var pinItems = [];
  var scrubItems = [];
  var fadeItems = [];
  var heroSpan = 1;
  var progressBar = null;

  /* 只在"测量"时读一次布局，帧循环里只用缓存值（避免布局抖动） */
  function measure() {
    var y = window.pageYOffset;
    var vh = window.innerHeight;
    parallaxItems.forEach(function (it) {
      var r = it.el.getBoundingClientRect();
      it.docTop = r.top + y;
      it.h = r.height;
    });
    pinItems.forEach(function (it) {
      var r = it.el.getBoundingClientRect();
      it.docTop = r.top + y;
      it.h = r.height;
    });
    scrubItems.forEach(function (it) {
      /* 进度按"视频所在容器"算，不能按视频自身——绝对定位的视频高度往往等于视口高，行程恒为 0 */
      var host = it.host || it.el;
      var r = host.getBoundingClientRect();
      it.docTop = r.top + y;
      it.h = r.height;
    });
    fadeItems.forEach(function (it) {
      var r = it.el.getBoundingClientRect();
      it.docTop = r.top + y;
      it.h = r.height;
    });
    /* 首屏淡出锚定在首个 section 上，避免整页进度被后段长页面稀释 */
    var firstSection = document.querySelector('main > section, section, header');
    if (firstSection) {
      var fr = firstSection.getBoundingClientRect();
      heroSpan = Math.max(1, fr.height);
    }
    root.style.setProperty('--plm-vh', vh + 'px');
  }

  function frame() {
    var y = window.pageYOffset;
    var vh = window.innerHeight;

    /* 全局滚动进度 0..1 */
    var max = Math.max(1, document.documentElement.scrollHeight - vh);
    root.style.setProperty('--plm-scroll', (y / max).toFixed(4));

    /* 视差：元素中心相对视口中心的偏移，归一化到 -1.6..1.6 */
    for (var i = 0; i < parallaxItems.length; i++) {
      var it = parallaxItems[i];
      var half = vh / 2 + (it.h || 0) / 2;
      var off = half > 0 ? ((it.docTop || 0) + (it.h || 0) / 2 - (y + vh / 2)) / half : 0;
      off = clamp(off, -1.6, 1.6);
      it.el.style.transform = 'translate3d(0,' + (-off * it.k * 100).toFixed(2) + 'px,0)';
    }

    /* pin 进度（写到容器与每个 panel 上）—— 降级时完全交给 CSS，保证所有段落可读 */
    for (var j = 0; j < pinItems.length; j++) {
      if (reduce) continue;
      var p = pinItems[j];
      var total = (p.h || 0) - vh;
      var prog = total > 0 ? clamp((y - (p.docTop || 0)) / total, 0, 1) : 0;
      p.el.style.setProperty('--p', prog.toFixed(4));
      var panels = p.el.querySelectorAll('.plm-panel');
      var count = panels.length;
      /* 同一时刻只显示一段：由 --p 决定当前段落，CSS transition 负责淡入淡出 */
      var active = prog >= 1 ? count - 1 : Math.floor(prog * count);
      for (var k = 0; k < count; k++) {
        var on = k === active;
        panels[k].style.setProperty('--lp', on ? '1' : '0');
        panels[k].style.opacity = on ? 1 : 0;
        panels[k].style.transform = on ? 'none' : 'translate3d(0,' + (k < active ? -18 : 18) + 'px,0)';
      }
    }

    /* 视频 scrub：容器滚过时把进度写进视频时间轴（只 seek、不播放） */
    for (var s = 0; s < scrubItems.length; s++) {
      if (reduce) continue;
      var sc = scrubItems[s];
      var tot = (sc.h || 0) - vh;
      var pr = tot > 0 ? clamp((y - (sc.docTop || 0)) / tot, 0, 1) : 0;
      sc.el.style.setProperty('--scrub', pr.toFixed(4));
      scrubTo(sc.el, pr);
    }

    /* 首屏让位：data-plm-fade-at="0.3" —— 滚过 60% 视口后淡出并上移 24px，
       让正文第一句成为新的视觉焦点。没有这个，长页面的首屏会"赖着不走"。 */
    for (var q = 0; q < fadeItems.length; q++) {
      var fd = fadeItems[q];
      var span = Math.max(1, vh * 0.6);
      var rel = clamp((y - (fd.docTop || 0)) / span, 0, 1);
      var t = reduce ? 1 : clamp((rel - fd.at) / 0.18, 0, 1);
      fd.el.style.opacity = (1 - t).toFixed(3);
      fd.el.style.transform = 'translate3d(0,' + (-t * 24).toFixed(2) + 'px,0)';
    }

    raf(frame);
  }

  /* 时间轴写入：仅当差值超过 1/30 秒才 seek，避免每帧触发解码风暴 */
  function scrubTo(v, p) {
    var d = v.duration;
    if (!(d > 0) || !isFinite(d) || v.readyState < 1) return;
    var t = p * (d - 0.05);
    if (Math.abs(t - (v.__plmT || -1)) > 0.033) {
      v.__plmT = t;
      try { v.currentTime = t; } catch (e) {}
    }
  }

  /* ---------- 2. 入场（IntersectionObserver） ---------- */
  function initReveal() {
    var els = [].slice.call(document.querySelectorAll('[data-plm-reveal],[data-plm-split]'));
    if (!els.length) return;

    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('plm-in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        var d = parseInt(el.getAttribute('data-plm-reveal') || '0', 10);
        el.style.transitionDelay = (el.dataset.plmSplitIndex ? 0 : d) + 'ms';
        el.classList.add('plm-in');
        io.unobserve(el);
        /* 数字滚动：既支持把 data-plm-count 写在入场元素上，也支持写在其子元素上 */
        if (el.hasAttribute('data-plm-count') && !el.dataset.plmCounted) {
          el.dataset.plmCounted = '1';
          countUp(el, parseFloat(el.getAttribute('data-plm-count')));
        }
        var counters = el.querySelectorAll('[data-plm-count]');
        for (var ci = 0; ci < counters.length; ci++) {
          var c = counters[ci];
          if (c.dataset.plmCounted) continue;
          c.dataset.plmCounted = '1';
          countUp(c, parseFloat(c.getAttribute('data-plm-count')));
        }
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -6% 0px' });

    els.forEach(function (el) {
      /* 逐字拆分 */
      if (el.hasAttribute('data-plm-split') && !el.dataset.plmSplit) {
        el.dataset.plmSplit = '1';
        var text = el.textContent;
        el.textContent = '';
        var frag = document.createDocumentFragment();
        var idx = 0;
        /* 中文按字拆、英文按词拆，空格保留为可断行的 span */
        text.split(/(\s+)/).forEach(function (chunk) {
          if (!chunk) return;
          if (/^\s+$/.test(chunk)) { frag.appendChild(document.createTextNode(' ')); return; }
          var words = /[A-Za-z0-9@#/.,'’\-]/.test(chunk) ? [chunk] : chunk.split('');
          words.forEach(function (w) {
            var s = document.createElement('span');
            s.className = 'plm-ch';
            s.style.setProperty('--i', idx++);
            s.textContent = w;
            frag.appendChild(s);
          });
        });
        el.appendChild(frag);
      }
      io.observe(el);
    });

    /* 兜底：首帧不派发的环境（无头浏览器）也要保证不空白 */
    setTimeout(function () {
      els.forEach(function (el) {
        if (el.classList.contains('plm-in')) return;
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.94 && r.bottom > 0) el.classList.add('plm-in');
      });
    }, 700);
  }

  /* ---------- 数字滚动（独立观察，元素可以不在任何 reveal 容器里） ---------- */
  function initCounters() {
    var els = [].slice.call(document.querySelectorAll('[data-plm-count]'));
    if (!els.length) return;
    var fire = function (el) {
      if (el.dataset.plmCounted) return;
      el.dataset.plmCounted = '1';
      countUp(el, parseFloat(el.getAttribute('data-plm-count')));
    };
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach(fire);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        fire(e.target);
      });
    }, { threshold: 0.5 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 3. 数字滚动 ---------- */
  function countUp(el, target) {
    if (reduce) { el.textContent = fmt(target); return; }
    var start = now(), dur = 1200;
    var dec = (String(target).split('.')[1] || '').length;
    function step() {
      var t = clamp((now() - start) / dur, 0, 1);
      var e = 1 - Math.pow(1 - t, 3);
      el.textContent = fmt(target * e, dec);
      if (t < 1) raf(step);
    }
    step();
  }
  function fmt(n, dec) {
    dec = dec || 0;
    return (Math.round(n * Math.pow(10, dec)) / Math.pow(10, dec)).toLocaleString('en-US', {
      minimumFractionDigits: dec, maximumFractionDigits: dec
    });
  }

  /* ---------- 4. 磁吸 + 倾斜（指针，同一条 rAF 节流） ---------- */
  var magnetItems = [];
  var tiltItems = [];
  var pointerDirty = false;

  function initPointer() {
    if (!fine || reduce) return;   /* reduce 下磁吸与倾斜一并关闭，避免眩晕 */

    each('[data-plm-magnet]', function (el) {
      magnetItems.push({ el: el, k: parseFloat(el.getAttribute('data-plm-magnet')) || 0.35, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 });
    });
    each('[data-plm-tilt]', function (el) {
      /* 角度是很小的数：4deg 已是"高级"上限，超过 8deg 立刻变玩具 */
      var max = parseFloat(el.getAttribute('data-plm-tilt')) || 4;
      tiltItems.push({ el: el, rx: 0, ry: 0, vrx: 0, vry: 0, trx: 0, try_: 0, max: max });
    });

    window.addEventListener('pointermove', function (e) {
      var px = e.clientX, py = e.clientY;

      magnetItems.forEach(function (it) {
        var r = it.el.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var dx = px - cx, dy = py - cy;
        var inside = Math.abs(dx) < r.width * 0.7 && Math.abs(dy) < r.height * 1.2;
        it.tx = inside ? dx * it.k : 0;
        it.ty = inside ? dy * it.k : 0;
      });

      tiltItems.forEach(function (it) {
        var r = it.el.getBoundingClientRect();
        var inside = px > r.left && px < r.right && py > r.top && py < r.bottom;
        var nx = inside ? (px - r.left) / r.width : 0.5;
        var ny = inside ? (py - r.top) / r.height : 0.5;
        it.el.style.setProperty('--mx', (nx * 100).toFixed(2) + '%');
        it.el.style.setProperty('--my', (ny * 100).toFixed(2) + '%');
        it.trx = inside ? (0.5 - ny) * it.max : 0;
        it.try_ = inside ? (nx - 0.5) * it.max * 1.15 : 0;
      });

      pointerDirty = true;
    }, { passive: true });

    /* 指针停止后仍继续收敛（只写有变化的元素，避免每帧改样式） */
    (function pointerLoop() {
      for (var i = 0; i < magnetItems.length; i++) {
        var it = magnetItems[i];
        var nx = it.x, ny = it.y;
        var s = springStep(it.x, it.vx, it.tx, 210, 20, 1 / 60);
        nx = s[0]; it.vx = s[1];
        s = springStep(it.y, it.vy, it.ty, 210, 20, 1 / 60);
        ny = s[0]; it.vy = s[1];
        if (Math.abs(nx - it.x) > 0.01 || Math.abs(ny - it.y) > 0.01) {
          it.x = nx; it.y = ny;
          it.el.style.transform = 'translate3d(' + nx.toFixed(2) + 'px,' + ny.toFixed(2) + 'px,0)';
        }
      }
      for (var j = 0; j < tiltItems.length; j++) {
        var t = tiltItems[j];
        var sx = springStep(t.rx, t.vrx, t.trx, 170, 24, 1 / 60);
        var rx = sx[0]; t.vrx = sx[1];
        var sy = springStep(t.ry, t.vry, t.try_, 170, 24, 1 / 60);
        var ry = sy[0]; t.vry = sy[1];
        if (Math.abs(rx - t.rx) > 0.01 || Math.abs(ry - t.ry) > 0.01) {
          t.rx = rx; t.ry = ry;
          t.el.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
        }
      }
      pointerDirty = false;
      raf(pointerLoop);
    })();
  }

  /* ---------- 5. 跑马灯 ---------- */
  function initMarquee() {
    each('[data-plm-marquee]', function (el) {
      var track = el.querySelector('[data-plm-marquee-track]') || el.firstElementChild;
      if (!track) return;
      var speed = parseFloat(el.getAttribute('data-plm-marquee')) || 24;
      var dir = el.hasAttribute('data-plm-marquee-reverse') ? 1 : -1;
      /* 复制一份内容，保证首尾相接 */
      if (!track.dataset.plmCloned) {
        track.dataset.plmCloned = '1';
        track.innerHTML += track.innerHTML;
      }
      var x = 0, half = 0, paused = false;
      var measureMq = function () { half = track.scrollWidth / 2; };
      measureMq();
      window.addEventListener('resize', measureMq);
      el.addEventListener('pointerenter', function () { paused = true; });
      el.addEventListener('pointerleave', function () { paused = false; });
      (function loop() {
        if (!paused && !reduce) {
          x += dir * (speed / 60);
          if (half > 0) {
            if (x <= -half) x += half;
            if (x >= 0 && dir > 0) x -= half;
          }
          track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
        }
        raf(loop);
      })();
    });
  }

  /* ---------- 6. 自定义光标 ---------- */
  function initCursor() {
    var host = document.querySelector('[data-plm-cursor]');
    if (!host || !fine || reduce) return;
    var dot = host.querySelector('.plm-cursor__dot');
    var ring = host.querySelector('.plm-cursor__ring');
    if (!dot || !ring) return;
    root.classList.add('plm-has-cursor');

    var tx = innerWidth / 2, ty = innerHeight / 2, rx = tx, ry = ty, cx = tx, cy = ty, vx = 0, vy = 0, shown = false;

    window.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!shown) { shown = true; host.classList.add('is-on'); }
      var t = e.target.closest ? e.target.closest('a,button,[data-plm-cursor-state]') : null;
      host.classList.toggle('is-link', !!t);
      var lab = e.target.closest ? e.target.closest('[data-plm-cursor-label]') : null;
      if (lab) {
        var txt = lab.getAttribute('data-plm-cursor-label') || '';
        var span = host.querySelector('.plm-cursor__label');
        if (span && span.textContent !== txt) span.textContent = txt;
        host.classList.add('is-label');
      } else {
        host.classList.remove('is-label');
      }
    }, { passive: true });

    window.addEventListener('pointerdown', function () { host.classList.add('is-down'); });
    window.addEventListener('pointerup', function () { host.classList.remove('is-down'); });
    document.addEventListener('pointerleave', function () { host.classList.remove('is-on'); shown = false; });

    (function loop() {
      cx = tx; cy = ty;                 /* 小圆点逐帧硬对齐，绝不拖影 */
      var rsx = springStep(rx, vx, tx, 190, 25, 1 / 60); rx = rsx[0]; vx = rsx[1];
    var rsy = springStep(ry, vy, ty, 190, 25, 1 / 60); ry = rsy[0]; vy = rsy[1];
      dot.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0) translate(-50%,-50%)';
      ring.style.transform = 'translate3d(' + rx.toFixed(2) + 'px,' + ry.toFixed(2) + 'px,0) translate(-50%,-50%)';
      raf(loop);
    })();
  }

  /* ---------- 7. 可选：滚轮平滑 ---------- */
  function initSmooth() {
    if (!document.querySelector('[data-plm-smooth]') || reduce) return;
    var target = window.pageYOffset, active = false, timer = 0;
    window.addEventListener('wheel', function (e) {
      if (e.ctrlKey) return;                       /* 放行缩放手势 */
      if (e.target.closest && e.target.closest('[data-plm-nosmooth],input,textarea,select')) return;
      e.preventDefault();
      var d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
      target = clamp(target + d * 1.05, 0, document.documentElement.scrollHeight - window.innerHeight);
      active = true;
      clearTimeout(timer);
      timer = setTimeout(function () { active = false; }, 160);
    }, { passive: false });

    (function loop() {
      if (active) {
        var y = window.pageYOffset;
        var next = y + (target - y) * 0.16;
        if (Math.abs(target - next) < 0.6) next = target;
        window.scrollTo(0, next);
      }
      raf(loop);
    })();
  }

  /* ---------- 7b. 可选：视频 scrub 初始化 ---------- */
  function initScrub() {
    each('video[data-plm-scrub]', function (v) {
      v.muted = true;
      v.playsInline = true;
      v.preload = 'auto';
      if (v.paused === false) v.pause();
      var host = v.closest('section') || v.closest('[data-plm-scrub-host]') || v.parentElement || v;
      scrubItems.push({ el: v, host: host, docTop: 0, h: 0 });
      var seekFirst = function () { scrubTo(v, 0); };
      v.addEventListener('loadeddata', seekFirst);
      v.addEventListener('loadedmetadata', function () { measure(); });
    });
  }

  /* ---------- 启动 ---------- */
  function boot() {
    each('[data-plm-parallax]', function (el) {
      parallaxItems.push({ el: el, k: parseFloat(el.getAttribute('data-plm-parallax')) || 0.15, off: 0 });
    });
    each('[data-plm-pin]', function (el) { pinItems.push({ el: el, p: 0 }); });
    each('[data-plm-fade-at]', function (el) {
      fadeItems.push({ el: el, at: clamp(parseFloat(el.getAttribute('data-plm-fade-at')) || 0.3, 0, 1) });
    });

    initReveal();
    initCounters();
    initMarquee();
    initCursor();
    initPointer();
    initSmooth();
    initScrub();

    measure();
    window.addEventListener('scroll', function () { }, { passive: true });
    window.addEventListener('resize', function () { measure(); }, { passive: true });
    window.addEventListener('load', measure);
    document.fonts && document.fonts.ready && document.fonts.ready.then(measure);
    raf(frame);
    setTimeout(measure, 200);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
