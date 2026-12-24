/* Torah Classes filtered learning dashboard (client-side only).
   Data: assets/data/classes.json. Video hosting lives in each class's "video" object. */
(function () {
  'use strict';
  var form = document.getElementById('dash-filters');
  if (!form) return;

  var els = {
    speaker: document.getElementById('f-speaker'),
    category: document.getElementById('f-category'),
    subcategory: document.getElementById('f-subcategory'),
    language: document.getElementById('f-language'),
    level: document.getElementById('f-level'),
    source: document.getElementById('f-source'),
    search: document.getElementById('f-search'),
    mic: document.getElementById('f-mic'),
    micStatus: document.getElementById('mic-status'),
    sort: document.getElementById('f-sort'),
    reset: document.getElementById('f-reset'),
    count: document.getElementById('result-count'),
    results: document.getElementById('dash-results'),
    empty: document.getElementById('dash-empty'),
    status: document.getElementById('dash-status')
  };

  var data = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fill(select, values, allLabel) {
    var keep = select.value;
    select.innerHTML = '';
    var o = document.createElement('option');
    o.value = '';
    o.textContent = allLabel;
    select.appendChild(o);
    values.forEach(function (v) {
      var opt = document.createElement('option');
      opt.value = v;
      opt.textContent = v;
      select.appendChild(opt);
    });
    if (keep && values.indexOf(keep) !== -1) select.value = keep;
  }

  function uniqueSorted(list) {
    var seen = {};
    list.forEach(function (v) { if (v) seen[v] = true; });
    return Object.keys(seen).sort(function (a, b) { return a.localeCompare(b); });
  }

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function haystack(c) {
    return norm([c.title, c.speaker, c.category, c.subcategory, c.series, c.language, c.languageLabel, c.level, c.source, c.id].join(' '));
  }

  function formatDate(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
  }

  function updateSubcategories() {
    var cat = els.category.value;
    var subs = (data.taxonomy.subcategories || {})[cat];
    if (subs && subs.length) {
      els.subcategory.disabled = false;
      fill(els.subcategory, subs, 'All Subcategories');
    } else {
      fill(els.subcategory, [], 'All Subcategories');
      els.subcategory.value = '';
      els.subcategory.disabled = true;
    }
  }

  function filtered() {
    var f = {
      speaker: els.speaker.value,
      category: els.category.value,
      subcategory: els.subcategory.disabled ? '' : els.subcategory.value,
      language: els.language.value,
      level: els.level.value,
      source: els.source.value
    };
    var words = norm(els.search.value).split(/\s+/).filter(Boolean);
    var list = data.classes.filter(function (c) {
      if (f.speaker && c.speaker !== f.speaker) return false;
      if (f.category && c.category !== f.category) return false;
      if (f.subcategory && c.subcategory !== f.subcategory) return false;
      if (f.language && c.language !== f.language) return false;
      if (f.level && c.level !== f.level) return false;
      if (f.source && c.source !== f.source) return false;
      if (words.length) {
        var h = haystack(c);
        for (var i = 0; i < words.length; i++) if (h.indexOf(words[i]) === -1) return false;
      }
      return true;
    });
    var sort = els.sort.value;
    function dur(c) { return c.durationSeconds || 0; }
    list.sort(function (a, b) {
      if (sort === 'oldest') return (a.date || '').localeCompare(b.date || '') || a.id.localeCompare(b.id);
      if (sort === 'title') return a.title.localeCompare(b.title) || a.id.localeCompare(b.id);
      if (sort === 'shortest') {
        if (!dur(a) !== !dur(b)) return dur(a) ? -1 : 1;
        return dur(a) - dur(b) || a.id.localeCompare(b.id);
      }
      if (sort === 'longest') {
        if (!dur(a) !== !dur(b)) return dur(a) ? -1 : 1;
        return dur(b) - dur(a) || a.id.localeCompare(b.id);
      }
      return (b.date || '').localeCompare(a.date || '') || b.id.localeCompare(a.id);
    });
    return list;
  }

  var PLAY = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 7.8v8.4l6.6-4.2z" fill="currentColor"/></svg>';

  function card(c) {
    var lang = c.languageLabel || c.language;
    var meta = [];
    if (c.category) meta.push('<span class="dchip dchip-cat">' + esc(c.category) + '</span>');
    if (c.subcategory) meta.push('<span class="dchip">' + esc(c.subcategory) + '</span>');
    if (lang) meta.push('<span class="dchip dchip-lang">' + esc(lang) + '</span>');
    if (c.level) meta.push('<span class="dchip">' + esc(c.level) + '</span>');
    var facts = [];
    if (c.duration) facts.push('<span><span class="sr-only">Length: </span>' + esc(c.duration) + '</span>');
    if (c.date) facts.push('<span><span class="sr-only">Date: </span><time datetime="' + esc(c.date) + '">' + esc(formatDate(c.date)) + '</time></span>');
    if (c.source) facts.push('<span class="dsource dsource-' + (c.source === 'Ours' ? 'ours' : 'ta') + '"><span class="sr-only">Source: </span>' + esc(c.source) + '</span>');
    return '<li class="dcard" data-id="' + esc(c.id) + '">' +
      '<a class="dcard-link" href="' + esc(c.url) + '">' +
        '<span class="dcard-play" aria-hidden="true">' + PLAY + '</span>' +
        '<span class="dcard-body">' +
          '<span class="dcard-title">' + esc(c.title) + '</span>' +
          '<span class="dcard-speaker">' + esc(c.speaker) + (c.series ? ' <span class="dcard-series">&middot; Series: ' + esc(c.series) + '</span>' : '') + '</span>' +
          (meta.length ? '<span class="dcard-chips">' + meta.join('') + '</span>' : '') +
          '<span class="dcard-facts">' + facts.join('') + '</span>' +
        '</span>' +
      '</a></li>';
  }

  function render() {
    if (!data) return;
    var list = filtered();
    els.count.textContent = 'Found ' + list.length + ' Shiurim for the query';
    els.results.innerHTML = list.map(card).join('');
    els.empty.hidden = list.length !== 0;
  }

  function reset() {
    form.reset();
    els.search.value = '';
    els.sort.value = 'newest';
    ['speaker', 'category', 'language', 'level', 'source'].forEach(function (k) { els[k].value = ''; });
    updateSubcategories();
    render();
  }

  function setupMic() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      els.mic.disabled = true;
      els.mic.classList.add('is-unavailable');
      els.mic.title = 'Voice search is not available in this browser. Please type your search.';
      els.mic.setAttribute('aria-label', 'Voice search is not available in this browser');
      return;
    }
    var rec = null;
    els.mic.addEventListener('click', function () {
      if (rec) { rec.stop(); return; }
      rec = new SR();
      rec.lang = document.documentElement.lang || 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      els.mic.classList.add('is-listening');
      els.mic.setAttribute('aria-pressed', 'true');
      els.micStatus.textContent = 'Listening\u2026';
      rec.onresult = function (e) {
        var text = e.results && e.results[0] && e.results[0][0] ? e.results[0][0].transcript : '';
        if (text) { els.search.value = text; render(); }
      };
      rec.onerror = function () { els.micStatus.textContent = 'Voice search did not work. Please type your search.'; };
      rec.onend = function () {
        rec = null;
        els.mic.classList.remove('is-listening');
        els.mic.setAttribute('aria-pressed', 'false');
        if (els.micStatus.textContent === 'Listening\u2026') els.micStatus.textContent = '';
      };
      try { rec.start(); } catch (err) { rec = null; els.micStatus.textContent = 'Voice search did not work. Please type your search.'; }
    });
  }

  fetch('assets/data/classes.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (json) {
      data = json;
      var tx = data.taxonomy;
      fill(els.speaker, uniqueSorted(data.classes.map(function (c) { return c.speaker; })), 'All Speakers');
      fill(els.category, tx.categories, 'All Categories');
      fill(els.language, tx.languages, 'All Languages');
      fill(els.level, tx.levels, 'All Levels');
      fill(els.source, tx.sources, 'All Sources');
      updateSubcategories();
      els.status.hidden = true;
      render();
    })
    .catch(function () {
      els.status.hidden = false;
      els.status.textContent = 'The class list could not be loaded. Please refresh the page.';
    });

  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('change', function (e) {
    if (e.target === els.category) updateSubcategories();
    render();
  });
  els.search.addEventListener('input', render);
  els.sort.addEventListener('change', render);
  els.reset.addEventListener('click', function (e) { e.preventDefault(); reset(); });
  setupMic();
})();
