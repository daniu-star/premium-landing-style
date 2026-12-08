/*!
 * premium-landing-style · micro.js
 * 三种"贴近感"微交互，与 motion.js 共用同一套指针语义，互不抢 transform：
 *   1. data-plm-label  悬停才浮出的名字标签（.plm-tag）
 *   2. data-plm-menu   下拉/折叠插槽，悬停滑出，移开 1s 后收起
 *   3. data-plm-spotlight 指针聚光（::after 径向光，只写 --sx/--sy，不建 DOM）
 * 零依赖，可单独引入；与 motion.js 同时存在时不要给同一元素挂 data-plm-tilt 与本文件的 spotlight。
 */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;
  var hoverQ = window.matchMedia('(hover: hover)');

  /* ---------- 1. 悬停下浮标签 ---------- */
  function initLabels() {
    var els = [].slice.call(document.querySelectorAll('[data-plm-label]'));
    els.forEach(function (el) {
      var tag = el.querySelector('.plm-tag');
      if (!tag) return;
      el.classList.add('plm-label-ready');
      el.addEventListener('pointerenter', function () { el.classList.add('is-hover'); });
      el.addEventListener('pointerleave', function () { el.classList.remove('is-hover'); });
      el.addEventListener('focusin', function () { el.classList.add('is-hover'); });
      el.addEventListener('focusout', function () { el.classList.remove('is-hover'); });
    });
  }

  /* ---------- 2. 悬停滑出、移开 1s 收起 ---------- */
  function initMenus() {
    var HOLD = 1000;
    var els = [].slice.call(document.querySelectorAll('[data-plm-menu]'));
    els.forEach(function (el) {
      var trigger = el.querySelector('[data-plm-menu-trigger]') || el.firstElementChild;
      var panel = el.querySelector('[data-plm-menu-panel]') || el.querySelector('.plm-menu');
      if (!panel) return;
      var timer = 0;
      var open = function () {
        clearTimeout(timer);
        el.classList.add('is-open');
        if (trigger && trigger.setAttribute) trigger.setAttribute('aria-expanded', 'true');
      };
      var close = function () {
        timer = window.setTimeout(function () {
          el.classList.remove('is-open');
          if (trigger && trigger.setAttribute) trigger.setAttribute('aria-expanded', 'false');
        }, HOLD);
      };
      var cancel = function () { clearTimeout(timer); };
      el.addEventListener('pointerenter', open);
      el.addEventListener('pointerleave', close);
      el.addEventListener('pointerenter', cancel);      /* 重新进入立刻取消收起 */
      el.addEventListener('focusin', open);
      el.addEventListener('focusout', close);
      if (trigger && trigger.setAttribute) trigger.setAttribute('aria-expanded', 'false');
    });
  }

  /* ---------- 3. 指针聚光 ---------- */
  function initSpotlight() {
    var els = [].slice.call(document.querySelectorAll('[data-plm-spotlight]'));
    els.forEach(function (el) {
      var set = function (x, y) {
        el.style.setProperty('--sx', x.toFixed(1) + 'px');
        el.style.setProperty('--sy', y.toFixed(1) + 'px');
      };
      el.addEventListener('pointerenter', function (e) {
        var r = el.getBoundingClientRect();
        set(e.clientX - r.left, e.clientY - r.top);
        el.classList.add('is-lit');
      });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        set(e.clientX - r.left, e.clientY - r.top);
      }, { passive: true });
      el.addEventListener('pointerleave', function () { el.classList.remove('is-lit'); });
      el.addEventListener('focusin', function () {
        set(el.clientWidth / 2, el.clientHeight / 2);
        el.classList.add('is-lit');
      });
      el.addEventListener('focusout', function () { el.classList.remove('is-lit'); });
    });
  }

  function boot() {
    initLabels();
    initMenus();
    initSpotlight();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* 自检钩子：面板可见性/收起用 */
  window.__plmMicro = {
    reduce: reduce,
    fine: fine,
    hover: hoverQ.matches,
    menus: function () {
      return [].map.call(document.querySelectorAll('[data-plm-menu]'), function (m) {
        return m.classList.contains('is-open');
      });
    }
  };
})();
