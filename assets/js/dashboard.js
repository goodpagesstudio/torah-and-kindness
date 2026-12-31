/* Torah Classes filtered learning dashboard (client-side only).
   Data: assets/data/classes.json. Video hosting lives in each class's "video" object. */
(function () {
  'use strict';
  var form = document.getElementById('dash-filters');
  if (!form) return;

  var SPEAKER_SLUGS = {
    "R' Zecharia Wallerstein ZTL": "r-zecharia-wallerstein",
    "R' Eli Karmel": "r-eli-karmel",
    "Harav Netaneli": "harav-netaneli"
  };

  var els = {
    speaker: document.getElementById('f-speaker'),
    topicsWrap: document.getElementById('f-topics-wrap'),
    topicsBtn: document.getElementById('f-topics-btn'),
    topicsLabel: document.getElementById('f-topics-label'),
    topicsPanel: document.getElementById('f-topics-panel'),
    topicsList: document.getElementById('f-topics-list'),
    topicsClear: document.getElementById('f-topics-clear'),
    subcategoryField: document.getElementById('f-subcategory-field'),
    subcategory: document.getElementById('f-subcategory'),
    language: document.getElementById('f-language'),
    level: document.getElementById('f-level'),
    source: document.getElementById('f-source'),
    search: document.getElementById('f-search'),
    sort: document.getElementById('f-sort'),
    reset: document.getElementById('f-reset'),
    count: document.getElementById('result-count'),
    results: document.getElementById('dash-results'),
    empty: document.getElementById('dash-empty'),
    status: document.getElementById('dash-status')
  };

  var data = null;
  var selectedTopics = [];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fill(select, values, allLabel, labelMap) {
    var keep = select.value;
    select.innerHTML = '';
    var o = document.createElement('option');
    o.value = '';
    o.textContent = allLabel;
    select.appendChild(o);
    values.forEach(function (v) {
      var opt = document.createElement('option');
      opt.value = v;
      opt.textContent = (labelMap && labelMap[v]) || v;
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
    return norm([c.title, c.speaker, c.category, c.subcategory, c.series, c.language, c.languageLabel, c.level, c.source === 'Ours' ? '' : c.source, c.id].join(' '));
  }

  function formatDate(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
  }

  function setTopicsOpen(open, returnFocus) {
    if (!els.topicsPanel || !els.topicsBtn) return;
    els.topicsPanel.hidden = !open;
    els.topicsBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (!open && returnFocus) els.topicsBtn.focus();
  }

  function updateTopicsButton() {
    if (!els.topicsLabel) return;
    els.topicsLabel.textContent = selectedTopics.length ? 'Topics (' + selectedTopics.length + ')' : 'Topics';
    if (els.topicsClear) els.topicsClear.hidden = selectedTopics.length === 0;
  }

  function buildTopicsDropdown(categories) {
    if (!els.topicsList) return;
    els.topicsList.innerHTML = categories.map(function (cat) {
      return '<label class="ms-item">' +
        '<input type="checkbox" name="topics" value="' + esc(cat) + '">' +
        '<span>' + esc(cat) + '</span>' +
      '</label>';
    }).join('');
    updateTopicsButton();
  }

  function syncSelectedTopics() {
    if (!els.topicsList) return;
    selectedTopics = Array.prototype.slice.call(els.topicsList.querySelectorAll('input[type="checkbox"]:checked'))
      .map(function (cb) { return cb.value; });
    updateTopicsButton();
    updateSubcategories();
  }

  function updateSubcategories() {
    if (!data) return;
    var anyClassHasSub = data.classes.some(function (c) {
      return !!(c.subcategory && String(c.subcategory).trim());
    });
    if (!anyClassHasSub) {
      if (els.subcategoryField) els.subcategoryField.hidden = true;
      fill(els.subcategory, [], 'All Subcategories');
      els.subcategory.value = '';
      els.subcategory.disabled = true;
      return;
    }
    if (els.subcategoryField) els.subcategoryField.hidden = false;
    var matchingClasses = selectedTopics.length === 0
      ? data.classes
      : data.classes.filter(function (c) { return selectedTopics.indexOf(c.category) !== -1; });
    var subs = uniqueSorted(matchingClasses.map(function (c) {
      return c.subcategory ? String(c.subcategory).trim() : '';
    }));
    if (subs.length) {
      els.subcategory.disabled = false;
      fill(els.subcategory, subs, 'All Subcategories');
      if (els.subcategory.value && subs.indexOf(els.subcategory.value) === -1) {
        els.subcategory.value = '';
      }
    } else {
      fill(els.subcategory, [], 'No Subcategories');
      els.subcategory.value = '';
      els.subcategory.disabled = true;
    }
  }

  function filtered() {
    var f = {
      speaker: els.speaker.value,
      subcategory: els.subcategory.disabled ? '' : els.subcategory.value,
      language: els.language.value,
      level: els.level.value,
      source: els.source.value
    };
    var words = norm(els.search.value).split(/\s+/).filter(Boolean);
    var list = data.classes.filter(function (c) {
      if (f.speaker && c.speaker !== f.speaker) return false;
      if (selectedTopics.length && selectedTopics.indexOf(c.category) === -1) return false;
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
    // Only outside organizations get a label; own classes ("Ours") get no org label or highlight
    if (c.source && c.source !== 'Ours') {
      facts.push('<span class="dsource dsource-ta"><span class="sr-only">Organization: </span>' + esc(c.source) + '</span>');
    }
    var spSlug = SPEAKER_SLUGS[c.speaker];
    var spHtml = spSlug
      ? '<a class="dcard-speaker-link" href="speakers/' + esc(spSlug) + '.html">' + esc(c.speaker) + '</a>'
      : esc(c.speaker);
    return '<li class="dcard" data-id="' + esc(c.id) + '">' +
      '<div class="dcard-link">' +
        '<a class="dcard-play" href="' + esc(c.url) + '" aria-label="Watch ' + esc(c.title) + '">' + PLAY + '</a>' +
        '<div class="dcard-body">' +
          '<a class="dcard-title" href="' + esc(c.url) + '">' + esc(c.title) + '</a>' +
          '<span class="dcard-speaker">' + spHtml + (c.series ? ' <span class="dcard-series">&middot; Series: ' + esc(c.series) + '</span>' : '') + '</span>' +
          (meta.length ? '<span class="dcard-chips">' + meta.join('') + '</span>' : '') +
          '<span class="dcard-facts">' + facts.join('') + '</span>' +
        '</div>' +
      '</div></li>';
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
    ['speaker', 'language', 'level', 'source'].forEach(function (k) { els[k].value = ''; });
    if (els.topicsList) {
      els.topicsList.querySelectorAll('input[type="checkbox"]').forEach(function (cb) { cb.checked = false; });
    }
    selectedTopics = [];
    updateTopicsButton();
    updateSubcategories();
    setTopicsOpen(false, false);
    render();
  }

  if (els.topicsBtn) {
    els.topicsBtn.addEventListener('click', function () {
      setTopicsOpen(els.topicsPanel.hidden, false);
    });
  }
  if (els.topicsList) {
    els.topicsList.addEventListener('change', function () {
      syncSelectedTopics();
      render();
    });
  }
  if (els.topicsClear) {
    els.topicsClear.addEventListener('click', function () {
      els.topicsList.querySelectorAll('input[type="checkbox"]').forEach(function (cb) { cb.checked = false; });
      syncSelectedTopics();
      render();
    });
  }
  document.addEventListener('pointerdown', function (e) {
    if (els.topicsWrap && els.topicsPanel && !els.topicsPanel.hidden && !els.topicsWrap.contains(e.target)) {
      setTopicsOpen(false, false);
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && els.topicsPanel && !els.topicsPanel.hidden) {
      setTopicsOpen(false, true);
    }
  });

  fetch('assets/data/classes.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (json) {
      data = json;
      var tx = data.taxonomy;
      fill(els.speaker, uniqueSorted(data.classes.map(function (c) { return c.speaker; })), 'All Speakers');
      buildTopicsDropdown(tx.categories);
      fill(els.language, tx.languages, 'All Languages');
      fill(els.level, tx.levels, 'All Levels');
      var orgs = (tx.sources || []).filter(function (s) { return s !== 'Ours'; });
      fill(els.source, orgs, 'All Organizations');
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
    if (e.target && e.target.name === 'topics') return;
    render();
  });
  els.search.addEventListener('input', render);
  els.sort.addEventListener('change', render);
  els.reset.addEventListener('click', function (e) { e.preventDefault(); reset(); });
})();
