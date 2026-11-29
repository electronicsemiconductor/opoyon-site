/* 关于我们页：子栏目切换 + 证书灯箱 */
(function () {
  'use strict';

  /* ---------- 子栏目切换 ---------- */
  var tabs = document.querySelectorAll('[data-about-tab]');
  var panels = document.querySelectorAll('[data-about-panel]');

  function activate(key, scroll) {
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-about-tab') === key;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    panels.forEach(function (p) {
      p.hidden = p.getAttribute('data-about-panel') !== key;
    });

    // 切换后重新触发新面板内的进场动画
    document.querySelectorAll('[data-about-panel]:not([hidden]) .reveal').forEach(function (el) {
      el.classList.add('is-in');
    });

    if (scroll) {
      var panel = document.querySelector('[data-about-panel="' + key + '"]');
      var head = document.querySelector('.header');
      var subnav = document.querySelector('.subnav');
      if (panel) {
        var offset = (head ? head.offsetHeight : 78) + (subnav ? subnav.offsetHeight : 56);
        var top = panel.getBoundingClientRect().top + window.scrollY - offset - 1;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
    }

    // 支持通过 #cert 这类锚点直达
    if (history.replaceState) {
      history.replaceState(null, '', '#' + key);
    }
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      activate(t.getAttribute('data-about-tab'), true);
    });
  });

  // 初始：读取 URL hash
  function fromHash() {
    var k = (location.hash || '').replace('#', '');
    if (k && document.querySelector('[data-about-panel="' + k + '"]')) {
      activate(k, false);
    }
  }
  fromHash();

  // 同文档 hash 变化（含浏览器前进/后退）时同步切换
  window.addEventListener('hashchange', fromHash);

  /* ---------- 证书灯箱 ---------- */
  var box = document.querySelector('[data-lightbox]');
  if (!box) return;

  var boxImg = box.querySelector('img');

  function open(src, name) {
    boxImg.src = src;
    boxImg.alt = name || '';
    box.classList.add('is-open');
    box.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
  }

  function close() {
    box.classList.remove('is-open');
    box.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    setTimeout(function () { boxImg.src = ''; }, 300);
  }

  document.querySelectorAll('[data-cert]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      open(btn.getAttribute('data-cert'), btn.getAttribute('data-cert-name'));
    });
  });

  box.addEventListener('click', function (e) {
    if (e.target === box || e.target.closest('.lightbox-close')) close();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && box.classList.contains('is-open')) close();
  });
})();
