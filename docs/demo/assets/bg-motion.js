/*!
 * premium-landing-style · bg-motion
 * 背景动效层：缓慢漂移的柔光团 + 纸面颗粒 + 随滚动轻移。
 * 零依赖、DPR 感知、页面隐藏/离屏自动停、prefers-reduced-motion 降级为静帧。
 *
 * 用法：
 *   <link rel="stylesheet" href="motion.css">
 *   <link rel="stylesheet" href="bg-motion.css">
 *   <canvas data-plm-bg data-plm-bg-tone="neutral" data-plm-bg-strength="0.7"></canvas>
 *   <script src="bg-motion.js"></script>
 * tone: neutral | dark | warm | cool
 */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas = document.querySelector('[data-plm-bg]');
  if (!canvas) return;

  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var TONES = {
    neutral: ['rgba(255,255,255,0.62)', 'rgba(15,18,24,0.045)', 'rgba(255,255,255,0.48)'],
    dark:    ['rgba(72,96,255,0.17)', 'rgba(255,96,186,0.10)', 'rgba(86,240,214,0.08)'],
    warm:    ['rgba(255,186,132,0.16)', 'rgba(255,255,255,0.55)', 'rgba(196,170,255,0.10)'],
    cool:    ['rgba(120,190,255,0.15)', 'rgba(255,255,255,0.45)', 'rgba(140,255,225,0.08)']
  };

  var tone = TONES[canvas.getAttribute('data-plm-bg-tone')] || TONES.neutral;
  var strength = parseFloat(canvas.getAttribute('data-plm-bg-strength') || '1');
  if (!(strength > 0)) strength = 1;

  var W = 0, H = 0, DPR = 1;
  var blobs = [
    { ax: 0.62, ay: 0.54, rx: 0.26, ry: 0.22, sx: 0.000055, sy: 0.000041, p: 0.0, r: 0.52 },
    { ax: 0.30, ay: 0.62, rx: 0.30, ry: 0.18, sx: 0.000041, sy: 0.000057, p: 2.1, r: 0.62 },
    { ax: 0.52, ay: 0.34, rx: 0.24, ry: 0.26, sx: 0.000047, sy: 0.000036, p: 4.2, r: 0.46 }
  ];

  /* 颗粒：一次性生成 96×96 噪声瓦片，之后只做位移 */
  var grain = document.createElement('canvas');
  grain.width = grain.height = 96;
  var gctx = grain.getContext('2d');
  var gimg = gctx.createImageData(96, 96);
  for (var i = 0; i < gimg.data.length; i += 4) {
    var v = (Math.random() * 255) | 0;
    gimg.data[i] = gimg.data[i + 1] = gimg.data[i + 2] = v;
    gimg.data[i + 3] = 255;
  }
  gctx.putImageData(gimg, 0, 0);
  var grainPattern = ctx.createPattern(grain, 'repeat');

  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function draw(t, scrollY) {
    ctx.clearRect(0, 0, W, H);

    for (var i = 0; i < blobs.length; i++) {
      var b = blobs[i];
      var x = (b.ax + Math.sin(t * b.sx + b.p) * b.rx) * W;
      var y = (b.ay + Math.cos(t * b.sy + b.p * 1.3) * b.ry) * H - scrollY * 0.03;
      var rad = b.r * Math.max(W, H) * 0.52;
      var g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      var col = tone[i] || tone[0];
      g.addColorStop(0, withAlpha(col, alphaOf(col) * strength));
      g.addColorStop(1, withAlpha(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    if (grainPattern) {
      ctx.save();
      ctx.globalAlpha = 0.05 * Math.min(1, strength);
      ctx.translate(-(t * 0.004) % 96, -(t * 0.0037) % 96);
      ctx.fillStyle = grainPattern;
      ctx.fillRect(0, 0, W + 96, H + 96);
      ctx.restore();
    }
  }

  function alphaOf(rgba) {
    var m = /rgba?\([^)]*?,\s*([\d.]+)\s*\)/.exec(rgba);
    return m ? parseFloat(m[1]) : 1;
  }
  function withAlpha(rgba, a) {
    return rgba.replace(/rgba\(([^)]*?),\s*[\d.]+\s*\)/, 'rgba($1,' + a.toFixed(3) + ')');
  }

  var running = false;
  var visible = true;
  var last = 0;
  var FPS = 30; /* 够用且省电：40ms 一帧 */

  function loop(ts) {
    if (!running) return;
    if (ts - last >= 1000 / FPS) {
      last = ts;
      draw(ts, window.pageYOffset || 0);
    }
    requestAnimationFrame(loop);
  }

  function start() {
    if (running || !visible) return;
    running = true;
    requestAnimationFrame(loop);
  }
  function stop() { running = false; }

  resize();

  if (reduce) {
    draw(0, 0);
  } else {
    start();
    window.addEventListener('resize', function () { resize(); }, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stop(); } else { start(); }
    });
    /* 离屏就停，回到视口再启 */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) start(); else stop();
      }).observe(canvas);
    }
    /* 滚动只影响 0.03 的位移，不需要每帧读 scroll；这里每帧顺带读 pageYOffset 成本可忽略 */
  }
})();
