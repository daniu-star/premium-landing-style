/*!
 * premium-landing-style · particles.js（可选模块）
 * 零依赖 WebGL 点阵流光：给暗色首屏补一层"有体积感"的背景粒子。
 * 用法：在 <canvas data-plm-particles> 上挂属性即可；不引任何库。
 *
 *   <canvas data-plm-particles></canvas>
 *   CSS 里可用 var 调色：--plm-particles-a / --plm-particles-b，另可用
 *   --plm-particles-alpha（默认 .55）、--plm-particles-size（默认 2.2）
 *
 * 降级：无 WebGL 时给 canvas 加 .plm-no-webgl，由 CSS 画静态径向渐变兜底；
 * prefers-reduced-motion 时只画一帧静止画面。
 * 自检：window.__plmParticles = { ok, count, frames } —— 供探针读取。
 */
(function () {
  'use strict';
  if (window.__plmParticles) return;

  var mq = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  var reduce = mq('(prefers-reduced-motion: reduce)');

  function hexToRgb(hex) {
    hex = (hex || '').trim().replace('#', '');
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    var n = parseInt(hex, 16);
    if (hex.length !== 6 || isNaN(n)) return null;
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }

  var VS = [
    'attribute vec2 aPos;',
    'attribute float aSize;',
    'attribute float aSeed;',
    'uniform vec2 uRes;',
    'uniform vec2 uMouse;',
    'uniform float uTime;',
    'uniform float uScroll;',
    'uniform float uDpr;',
    'varying float vSeed;',
    'varying float vNear;',
    'void main(){',
    '  float t = uTime * 0.00013;',
    '  vec2 p = aPos;',
    '  p.x += sin(t * 1.7 + aSeed * 6.2832) * 0.013;',
    '  p.y += cos(t * 1.3 + aSeed * 4.7124) * 0.011;',
    '  p.y -= uScroll * 0.045 * (0.35 + aSeed);',
    '  vec2 d = p - uMouse;',
    '  d.x *= uRes.x / uRes.y;',
    '  float dist = length(d);',
    '  float near = smoothstep(0.30, 0.0, dist);',
    '  p += normalize(d + vec2(0.0001, 0.0001)) * near * 0.055;',
    '  vNear = near;',
    '  vSeed = aSeed;',
    '  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);',
    '  gl_PointSize = aSize * uDpr * (1.0 + near * 1.7);',
    '}'
  ].join('\n');

  var FS = [
    'precision mediump float;',
    'uniform vec3 uColorA;',
    'uniform vec3 uColorB;',
    'uniform float uAlpha;',
    'varying float vSeed;',
    'varying float vNear;',
    'void main(){',
    '  vec2 c = gl_PointCoord - vec2(0.5);',
    '  float d = length(c);',
    '  float a = smoothstep(0.5, 0.0, d);',
    '  a *= a;',
    '  vec3 col = mix(uColorA, uColorB, vSeed);',
    '  gl_FragColor = vec4(col, a * uAlpha * (1.0 + vNear * 0.9));',
    '}'
  ].join('\n');

  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(s) || 'shader compile failed');
    }
    return s;
  }

  function mount(canvas) {
    var gl = canvas.getContext('webgl2', { antialias: false, alpha: true })
      || canvas.getContext('webgl', { antialias: false, alpha: true })
      || canvas.getContext('experimental-webgl');
    if (!gl) {
      canvas.classList.add('plm-no-webgl');
      window.__plmParticles = { ok: false, count: 0, frames: 0, reason: 'no-webgl' };
      return;
    }

    var cs = getComputedStyle(canvas);
    var colA = hexToRgb(cs.getPropertyValue('--plm-particles-a')) || [0.35, 0.55, 1];
    var colB = hexToRgb(cs.getPropertyValue('--plm-particles-b')) || [0.85, 0.9, 1];
    var alpha = parseFloat(cs.getPropertyValue('--plm-particles-alpha')) || 0.55;
    var sizeK = parseFloat(cs.getPropertyValue('--plm-particles-size')) || 2.2;

    var prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('program link failed');
    gl.useProgram(prog);

    var U = {
      res: gl.getUniformLocation(prog, 'uRes'),
      mouse: gl.getUniformLocation(prog, 'uMouse'),
      time: gl.getUniformLocation(prog, 'uTime'),
      scroll: gl.getUniformLocation(prog, 'uScroll'),
      dpr: gl.getUniformLocation(prog, 'uDpr'),
      colA: gl.getUniformLocation(prog, 'uColorA'),
      colB: gl.getUniformLocation(prog, 'uColorB'),
      alpha: gl.getUniformLocation(prog, 'uAlpha')
    };

    var count = 0, dpr = 1, frames = 0, mouse = [0.5, 0.5], scroll = 0, visible = true;
    var posBuf = gl.createBuffer(), sizeBuf = gl.createBuffer(), seedBuf = gl.createBuffer();

    function build() {
      var w = canvas.clientWidth || canvas.width;
      var h = canvas.clientHeight || canvas.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);

      count = Math.round(Math.min(900, Math.max(120, w * h / 9000)));
      var pos = new Float32Array(count * 2);
      var size = new Float32Array(count);
      var seed = new Float32Array(count);
      for (var i = 0; i < count; i++) {
        pos[i * 2] = Math.random();
        pos[i * 2 + 1] = Math.random();
        var big = Math.random() < 0.08;
        size[i] = (big ? 2.4 + Math.random() * 1.8 : 0.7 + Math.random() * 1.1) * sizeK;
        seed[i] = Math.random();
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuf);
      gl.bufferData(gl.ARRAY_BUFFER, size, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
      gl.bufferData(gl.ARRAY_BUFFER, seed, gl.STATIC_DRAW);
    }

    function bindAttribs() {
      var aPos = gl.getAttribLocation(prog, 'aPos');
      var aSize = gl.getAttribLocation(prog, 'aSize');
      var aSeed = gl.getAttribLocation(prog, 'aSeed');
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuf);
      gl.enableVertexAttribArray(aSize);
      gl.vertexAttribPointer(aSize, 1, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf);
      gl.enableVertexAttribArray(aSeed);
      gl.vertexAttribPointer(aSeed, 1, gl.FLOAT, false, 0, 0);
    }

    function draw(t) {
      if (!count) return;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.uniform2f(U.res, canvas.clientWidth || 1, canvas.clientHeight || 1);
      gl.uniform2f(U.mouse, mouse[0], mouse[1]);
      gl.uniform1f(U.time, t);
      gl.uniform1f(U.scroll, scroll);
      gl.uniform1f(U.dpr, dpr);
      gl.uniform3fv(U.colA, colA);
      gl.uniform3fv(U.colB, colB);
      gl.uniform1f(U.alpha, alpha);
      gl.drawArrays(gl.POINTS, 0, count);
      frames++;
      window.__plmParticles = { ok: true, count: count, frames: frames };
    }

    build();
    bindAttribs();

    window.addEventListener('resize', function () { build(); bindAttribs(); }, { passive: true });
    window.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      mouse[0] = (e.clientX - r.left) / (r.width || 1);
      mouse[1] = 1 - (e.clientY - r.top) / (r.height || 1);
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { visible = e.isIntersecting; });
      }, { rootMargin: '80px' }).observe(canvas);
    }

    if (reduce) { draw(0); return; }

    (function loop() {
      if (visible) {
        var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        scroll = (window.pageYOffset / max) * 2 - 1;
        draw(performance.now());
      }
      window.requestAnimationFrame(loop);
    })();
  }

  function boot() {
    var canvases = [].slice.call(document.querySelectorAll('canvas[data-plm-particles]'));
    canvases.forEach(function (c) {
      try { mount(c); } catch (err) {
        c.classList.add('plm-no-webgl');
        window.__plmParticles = { ok: false, count: 0, frames: 0, reason: (err && err.message) || 'error' };
      }
    });
    if (!canvases.length) window.__plmParticles = { ok: false, bind: false, count: 0, frames: 0 };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
