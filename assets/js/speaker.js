/* Speaker detail page controller (client-side, driven by assets/data/classes.json) */
(function () {
  'use strict';
  var app = document.getElementById('speaker-app');
  if (!app) return;

  var speakerKey = app.getAttribute('data-speaker') || '';
  var portrait = app.getAttribute('data-portrait') || '';
  var initials = app.getAttribute('data-initials') || 'TK';
  var PER_PAGE = 6;

  var searchEl = document.getElementById('sp-search');
  var sortEl = document.getElementById('sp-sort');
  var gridEl = document.getElementById('sp-grid');
  var pagerEl = document.getElementById('sp-pager');
  var emptyEl = document.getElementById('sp-empty');
  var topicsEl = document.getElementById('sp-topics');
  var countEl = document.getElementById('sp-count');

  var allClasses = [];
  var activeTopic = '';
  var page = 1;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  var CHECK_SVG = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 9.5 17 19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CLOCK_SVG = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v5l3.5 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  var PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';

  function getFiltered() {
    var words = norm(searchEl ? searchEl.value : '').split(/\s+/).filter(Boolean);
    var list = allClasses.filter(function (c) {
      var label = c.category || c.languageLabel || c.language || '';
      if (activeTopic && label !== activeTopic) return false;
      if (words.length) {
        var h = norm([c.title, c.category, c.subcategory, c.series, c.language, c.languageLabel].join(' '));
        for (var i = 0; i < words.length; i++) if (h.indexOf(words[i]) === -1) return false;
      }
      return true;
    });
    var sort = sortEl ? sortEl.value : 'newest';
    function dur(c) { return c.durationSeconds || 0; }
    list.sort(function (a, b) {
      if (sort === 'oldest') return (a.date || '').localeCompare(b.date || '') || a.id.localeCompare(b.id);
      if (sort === 'title') return a.title.localeCompare(b.title) || a.id.localeCompare(b.id);
      if (sort === 'shortest') return dur(a) - dur(b) || a.id.localeCompare(b.id);
      if (sort === 'longest') return dur(b) - dur(a) || a.id.localeCompare(b.id);
      return (b.date || '').localeCompare(a.date || '') || b.id.localeCompare(a.id);
    });
    return list;
  }

  function renderCard(c) {
    var href = '../' + c.url;
    var catLabel = c.category || c.languageLabel || c.language || 'Torah Class';
    var thumbInner = portrait
      ? '<img src="../' + esc(portrait) + '" alt="" loading="lazy">'
      : '<span class="scard-thumb-mono" aria-hidden="true">' + esc(initials) + '</span>';
    return '<article class="scard">' +
      '<a class="scard-thumb" href="' + esc(href) + '" aria-label="Watch ' + esc(c.title) + '">' +
        thumbInner +
        '<span class="scard-play" aria-hidden="true">' + PLAY_SVG + '</span>' +
      '</a>' +
      '<div class="scard-body">' +
        '<h3 class="scard-title"><a href="' + esc(href) + '">' + esc(c.title) + '</a></h3>' +
        '<div class="scard-cat">' + esc(catLabel) + '</div>' +
        (c.duration ? '<div class="scard-dur">' + CLOCK_SVG + '<span>' + esc(c.duration) + '</span></div>' : '') +
        '<a class="scard-btn" href="' + esc(href) + '">Watch Now &rsaquo;</a>' +
      '</div>' +
    '</article>';
  }

  function renderTopics() {
    if (!topicsEl) return;
    var counts = {};
    allClasses.forEach(function (c) {
      var k = c.category || c.languageLabel || c.language;
      if (k) counts[k] = (counts[k] || 0) + 1;
    });
    var keys = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a] || a.localeCompare(b); });
    if (!keys.length) {
      topicsEl.innerHTML = '<p style="margin:0;color:var(--muted)">More topics coming soon.</p>';
      return;
    }
    var html = '<div class="topic-check-list">' + keys.map(function (k) {
      var on = activeTopic === k;
      return '<button type="button" class="topic-check-btn' + (on ? ' is-active' : '') + '" data-topic="' + esc(k) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        CHECK_SVG + '<span>' + esc(k) + '</span>' +
      '</button>';
    }).join('') + '</div>';
    topicsEl.innerHTML = html;
  }

  function renderPager(totalPages) {
    if (!pagerEl) return;
    if (totalPages <= 1) { pagerEl.innerHTML = ''; return; }
    var btns = [];
    for (var i = 1; i <= totalPages; i++) {
      btns.push('<button type="button" class="pager-btn' + (i === page ? ' is-current' : '') + '" data-page="' + i + '"' + (i === page ? ' aria-current="page"' : '') + '>' + i + '</button>');
    }
    btns.push('<button type="button" class="pager-btn" data-page="' + (page + 1) + '"' + (page >= totalPages ? ' disabled' : '') + '>Next Page &rsaquo;</button>');
    pagerEl.innerHTML = btns.join('');
  }

  function render() {
    var list = getFiltered();
    var totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    if (page > totalPages) page = totalPages;
    var slice = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
    if (countEl) {
      countEl.textContent = list.length + (list.length === 1 ? ' Shiur' : ' Shiurim') + (activeTopic ? ' in ' + activeTopic : '');
    }
    gridEl.innerHTML = slice.map(renderCard).join('');
    if (emptyEl) emptyEl.hidden = list.length !== 0;
    renderPager(totalPages);
  }

  if (topicsEl) {
    topicsEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-topic]');
      if (!b) return;
      var t = b.getAttribute('data-topic');
      activeTopic = activeTopic === t ? '' : t;
      page = 1;
      renderTopics();
      render();
    });
  }
  if (pagerEl) {
    pagerEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-page]');
      if (!b || b.disabled) return;
      page = parseInt(b.getAttribute('data-page'), 10) || 1;
      render();
      app.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
  if (searchEl) searchEl.addEventListener('input', function () { page = 1; render(); });
  if (sortEl) sortEl.addEventListener('change', function () { page = 1; render(); });

  fetch('../assets/data/classes.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (json) {
      allClasses = (json.classes || []).filter(function (c) { return c.speaker === speakerKey; });
      renderTopics();
      render();
    })
    .catch(function () {
      if (emptyEl) {
        emptyEl.hidden = false;
        emptyEl.textContent = 'Classes could not be loaded. Please refresh the page.';
      }
    });
})();
