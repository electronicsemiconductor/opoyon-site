/* 新闻页：栏目切换 + 分页 */
(function () {
  'use strict';

  var PER_PAGE = 8;

  /* ---------- 分页 ---------- */
  function setupPager(panel) {
    if (panel.__pager) return panel.__pager;

    var list = panel.querySelector('.news-rows');
    var bar = panel.querySelector('[data-pager]');
    if (!list || !bar) return null;

    var rows = Array.prototype.slice.call(list.querySelectorAll('.news-row'));
    var pages = Math.ceil(rows.length / PER_PAGE);
    if (pages <= 1) {
      bar.hidden = true;
      return null;
    }

    var cur = 1;

    function paint() {
      rows.forEach(function (r, i) {
        var onPage = Math.floor(i / PER_PAGE) + 1 === cur;
        r.hidden = !onPage;
        if (onPage) r.classList.add('is-in');
      });

      var html = '';
      html += '<button type="button" data-pg="prev"' + (cur === 1 ? ' disabled' : '') + '>上一页</button>';
      for (var p = 1; p <= pages; p++) {
        html += '<button type="button" data-pg="' + p + '"' +
                (p === cur ? ' class="is-current"' : '') + '>' + p + '</button>';
      }
      html += '<button type="button" data-pg="next"' + (cur === pages ? ' disabled' : '') + '>下一页</button>';
      html += '<span class="pg-info">共 ' + rows.length + ' 篇 · 第 ' + cur + '/' + pages + ' 页</span>';
      bar.innerHTML = html;
    }

    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-pg]');
      if (!btn || btn.disabled) return;
      var v = btn.getAttribute('data-pg');
      if (v === 'prev') cur = Math.max(1, cur - 1);
      else if (v === 'next') cur = Math.min(pages, cur + 1);
      else cur = parseInt(v, 10);
      paint();

      var top = list.getBoundingClientRect().top + window.scrollY;
      var head = document.querySelector('.header');
      var subnav = document.querySelector('.subnav');
      var offset = (head ? head.offsetHeight : 78) + (subnav ? subnav.offsetHeight : 56);
      if (top - offset < window.scrollY) {
        window.scrollTo({ top: Math.max(0, top - offset - 20), behavior: 'smooth' });
      }
    });

    panel.__pager = { paint: paint, reset: function () { cur = 1; paint(); } };
    paint();
    return panel.__pager;
  }

  /* ---------- 栏目切换 ---------- */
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

    var target = document.querySelector('[data-news-panel="' + key + '"]');
    if (target) {
      setupPager(target);
      target.querySelectorAll('.reveal').forEach(function (el) {
        el.classList.add('is-in');
      });
    }

    if (scroll && target) {
      var head = document.querySelector('.header');
      var subnav = document.querySelector('.subnav');
      var offset = (head ? head.offsetHeight : 78) + (subnav ? subnav.offsetHeight : 56);
      var top = target.getBoundingClientRect().top + window.scrollY - offset - 1;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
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

  // 首个可见面板先建分页
  var first = document.querySelector('[data-news-panel]:not([hidden])');
  if (first) setupPager(first);

  fromHash();
  window.addEventListener('hashchange', fromHash);
})();
