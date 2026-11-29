/* 新闻页：栏目切换 */
(function () {
  'use strict';

  var tabs = document.querySelectorAll('[data-news-tab]');
  var panels = document.querySelectorAll('[data-news-panel]');
  if (!tabs.length) return;

  function activate(key, scroll) {
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-news-tab') === key;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    panels.forEach(function (p) {
      p.hidden = p.getAttribute('data-news-panel') !== key;
    });

    document.querySelectorAll('[data-news-panel]:not([hidden]) .reveal').forEach(function (el) {
      el.classList.add('is-in');
    });

    if (scroll) {
      var head = document.querySelector('.header');
      var subnav = document.querySelector('.subnav');
      var target = document.querySelector('[data-news-panel="' + key + '"]');
      if (target) {
        var offset = (head ? head.offsetHeight : 78) + (subnav ? subnav.offsetHeight : 56);
        var top = target.getBoundingClientRect().top + window.scrollY - offset - 1;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
    }

    if (history.replaceState) {
      history.replaceState(null, '', '#' + key);
    }
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      activate(t.getAttribute('data-news-tab'), true);
    });
  });

  function fromHash() {
    var k = (location.hash || '').replace('#', '');
    if (k && document.querySelector('[data-news-panel="' + k + '"]')) {
      activate(k, false);
    }
  }
  fromHash();
  window.addEventListener('hashchange', fromHash);
})();
