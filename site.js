(function () {
  'use strict';

  /* =========================================================================
     Easy-to-edit configuration constants
     ========================================================================= */
  var GA4_ID = ''; // Set to e.g. 'G-XXXXXXXXXX' when ready; nothing loads while empty.
  var DEDICATION_SHEET = ''; // Published Google Sheet CSV URL; blank uses the 2 default lines.
  var DEDICATION_EMAIL = 'info@torahandkindness.com';

  /* Resolve relative root prefix from this script's src so links work on any path/host */
  var ROOT = (function () {
    var s = document.currentScript || document.querySelector('script[src*="site.js"]');
    if (!s) return '';
    var src = s.getAttribute('src') || '';
    var idx = src.indexOf('site.js');
    return idx >= 0 ? src.slice(0, idx) : '';
  })();

  /* =========================================================================
     1. Mobile menu
     ========================================================================= */
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('site-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
      }
    });
  }

  /* =========================================================================
     2. Share / copy link (no server, no forms)
     ========================================================================= */
  var status = document.querySelector('.copy-status');
  function say(msg) { if (status) status.textContent = msg; }
  function copyUrl() {
    var url = window.location.href.split('#')[0];
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(url).then(function () { say('Link copied.'); }, function () { say(url); });
    }
    say(url);
    return Promise.resolve();
  }
  var share = document.querySelector('[data-share]');
  if (share) {
    share.addEventListener('click', function () {
      if (navigator.share) {
        navigator.share({ title: document.title, url: window.location.href.split('#')[0] }).catch(function () {});
      } else {
        copyUrl();
      }
    });
  }
  var copy = document.querySelector('[data-copy-link]');
  if (copy) copy.addEventListener('click', copyUrl);

  /* =========================================================================
     3. Attention Badge (every page, calm & fully dismissible; footer link reopens)
     ========================================================================= */
  (function initAttentionBadge() {
    var KEY = 'tak_notice_dismissed';

    function isDismissed() {
      try {
        if (window.localStorage) {
          if (localStorage.getItem(KEY) === '1' || localStorage.getItem('tak_notice_accepted') === '1') return true;
        }
      } catch (_) {}
      try {
        if (document.cookie && document.cookie.indexOf(KEY + '=1') !== -1) return true;
      } catch (_) {}
      return false;
    }

    function markDismissed() {
      try {
        if (window.localStorage) {
          localStorage.setItem(KEY, '1');
          localStorage.setItem('tak_notice_accepted', '1');
        }
      } catch (_) {}
      try {
        document.cookie = KEY + '=1; path=/; max-age=31536000; SameSite=Lax';
      } catch (_) {}
    }

    var box = document.getElementById('tak-notice');
    if (!box) {
      box = document.createElement('div');
      box.id = 'tak-notice';
      box.innerHTML =
        '<div class="tak-panel" id="tak-panel" hidden>' +
          '<div class="tak-box" role="dialog" aria-label="Important information">' +
            '<button type="button" class="tak-x" aria-label="Close">&#10005;</button>' +
            '<div class="tak-title">IMPORTANT! PLEASE READ</div>' +
            '<ol>' +
              '<li>We strongly recommend that all visitors sign up on our site to receive updates.</li>' +
              '<li><b>THE GEDOLEI YISROEL HAVE WARNED US ABOUT THE DANGERS OF THE INTERNET.</b> All those who use it <span class="nowrap">should <span class="only">only</span> do so</span> with an approved filter in place.</li>' +
              '<li>Anything on this site may change at any time, without notice.</li>' +
              '<li>This site is intended for Torah learning.</li>' +
              '<li>Nothing on this site is medical, legal or financial advice.</li>' +
              '<li>We strongly urge everyone to check the sources.</li>' +
              '<li>&#128226; We pride ourselves on being 100% EMET (truthful): For our visitors knowledge, if it is already not obvious, images on this site are not actual photos they are either generated or modified.&#128512;</li>' +
              '<li><b>For practical halacha, always consult your local Torah-observant Rabbi.</b></li>' +
            '</ol>' +
            '<button type="button" class="tak-accept">ACCEPT AND CONTINUE</button>' +
            '<div class="tak-terms">Accepting means you agree to our ' +
              '<a href="' + ROOT + 'terms.html">Terms</a> and ' +
              '<a href="' + ROOT + 'privacy.html">Privacy Policy</a>.</div>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="tak-mic" aria-label="Important notices" aria-expanded="false" aria-controls="tak-panel">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 3v18l-6-4.5H5c-1.1 0-2-.9-2-2v-5c0-1.1.9-2 2-2h7L18 3zm-11 13.5l1.5 4.5h2.5l-1.5-4.5H7zm13-6.5v4c1.1 0 2-.9 2-2s-.9-2-2-2z"/></svg>' +
        '</button>';
      document.body.appendChild(box);
    }

    var panel = box.querySelector('.tak-panel');
    var mic = box.querySelector('.tak-mic');
    var closeBtn = box.querySelector('.tak-x');
    var acceptBtn = box.querySelector('.tak-accept');
    if (!panel || !mic) return;

    if (isDismissed()) {
      box.classList.add('is-dismissed');
    }

    var lastTrigger = null;

    function setOpen(open, returnFocus) {
      panel.hidden = !open;
      mic.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && closeBtn) {
        closeBtn.focus();
      } else if (!open && returnFocus) {
        var target = (!box.classList.contains('is-dismissed') ? mic : lastTrigger);
        if (target && typeof target.focus === 'function') target.focus();
      }
    }

    function dismissAndClose() {
      markDismissed();
      box.classList.add('is-dismissed');
      setOpen(false, true);
    }

    mic.addEventListener('click', function () {
      lastTrigger = mic;
      setOpen(panel.hidden, false);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', dismissAndClose);
    }
    if (acceptBtn) {
      acceptBtn.addEventListener('click', dismissAndClose);
    }

    document.querySelectorAll('[data-open-notices]').forEach(function (el) {
      el.addEventListener('click', function () {
        lastTrigger = el;
        setOpen(true, false);
      });
    });

    document.addEventListener('pointerdown', function (e) {
      if (!panel.hidden && !box.contains(e.target) && !(e.target.closest && e.target.closest('[data-open-notices]'))) {
        setOpen(false, false);
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) {
        setOpen(false, true);
      }
    });
  })();

  /* =========================================================================
     4. Dedication Bar (Torah Classes & class pages only)
     ========================================================================= */
  (function initDedicationBar() {
    var inClasses = /\/torah-classes(\.html)?$|\/class\/|\/classes\//.test(location.pathname);
    if (!inClasses) return;

    var header = document.querySelector('.site-header');
    if (!header || document.getElementById('tak-dedication')) return;

    var LINES = [
      'for the Hatzlacha Rabbah and complete salvation for all our supporters and partners',
      'for the Geula Shelema, where our Father\u2019s Shechina will be out of Galut and on all the Righteous'
    ];
    var SUBJECT = 'Dedicate a Day of Learning';
    var BODY = [
      "BS'D",
      '',
      'Hi,',
      '',
      "I'm interested in dedicating on Torah & Kindness.",
      'Please give me more information.',
      '',
      'Thank you!'
    ].join('\r\n');

    var MONTHS = {};
    [['Tishrei', 'tishrei', 'tishri'], ['Cheshvan', 'cheshvan', 'heshvan', 'marcheshvan', 'mar cheshvan'],
     ['Kislev', 'kislev'], ['Tevet', 'tevet', 'teves', 'teveth'], ['Shevat', 'shevat', 'shvat'],
     ['Adar', 'adar'], ['Adar I', 'adar i', 'adar 1', 'adar a', 'adar aleph', 'adar rishon'],
     ['Adar II', 'adar ii', 'adar 2', 'adar b', 'adar bet', 'adar beis', 'adar sheni'],
     ['Nisan', 'nisan', 'nissan'], ['Iyar', 'iyar', 'iyyar'], ['Sivan', 'sivan'],
     ['Tammuz', 'tammuz', 'tamuz'], ['Av', 'av', 'menachem av'], ['Elul', 'elul']
    ].forEach(function (m) { m.slice(1).forEach(function (spelling) { MONTHS[spelling] = m[0]; }); });

    function readDate(text) {
      var clean = String(text || '').toLowerCase().replace(/['\u2019\u05f3]/g, '')
        .replace(/[^a-z0-9]+/g, ' ').trim();
      var m = clean.match(/^(\d{1,2})(?:st|nd|rd|th)? (?:of )?(.+?)(?: (\d{4}))?$/);
      return m && MONTHS[m[2]] ? { day: +m[1], month: MONTHS[m[2]], year: m[3] || '' } : null;
    }

    var h = {};
    try {
      new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' })
        .formatToParts(new Date()).forEach(function (p) { h[p.type] = p.value; });
    } catch (_) {}
    var today = readDate((h.day || '') + ' ' + (h.month || '') + ' ' + (h.year || ''));

    function isToday(d) {
      return !!d && !!today && d.day === today.day && (!d.year || d.year === today.year) &&
        (d.month === today.month || (d.month === 'Adar' && today.month.indexOf('Adar') === 0));
    }

    function readCSV(text) {
      var rows = [[]], cell = '', quoted = false;
      for (var i = 0; i < text.length; i++) {
        var c = text[i];
        if (quoted) {
          if (c !== '"') cell += c;
          else if (text[i + 1] === '"') { cell += '"'; i++; }
          else quoted = false;
        } else if (c === '"') quoted = true;
        else if (c === ',') { rows[rows.length - 1].push(cell); cell = ''; }
        else if (c === '\n') { rows[rows.length - 1].push(cell); cell = ''; rows.push([]); }
        else if (c !== '\r') cell += c;
      }
      rows[rows.length - 1].push(cell);
      return rows;
    }

    var bar = document.createElement('div');
    bar.id = 'tak-dedication';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Daily learning dedication');
    bar.innerHTML =
      '<div class="tak-d-card">' +
        '<div class="tak-d-label">Today\u2019s learning<br>is dedicated</div>' +
        '<div class="tak-d-names"></div>' +
        '<div class="tak-d-side"><span class="tak-d-date"></span><a>Dedicate a Day</a></div>' +
      '</div>';
    bar.querySelector('a').href = 'mailto:' + DEDICATION_EMAIL +
      '?subject=' + encodeURIComponent(SUBJECT) +
      '&body=' + encodeURIComponent(BODY);
    bar.querySelector('.tak-d-date').textContent =
      today ? today.day + ' ' + today.month + ' ' + today.year : [h.day, h.month, h.year].filter(Boolean).join(' ');

    var names = bar.querySelector('.tak-d-names');
    var current = 0;

    function showLines(lines) {
      names.textContent = '';
      current = 0;
      lines.forEach(function (text, i) {
        var s = document.createElement('span');
        s.textContent = text;
        if (i === 0) s.className = 'on';
        names.appendChild(s);
      });
    }

    showLines(LINES);
    header.insertAdjacentElement('afterend', bar);

    setInterval(function () {
      var all = names.children;
      if (all.length < 2) return;
      all[current].className = '';
      current = (current + 1) % all.length;
      all[current].className = 'on';
    }, 4000);

    if (DEDICATION_SHEET) {
      fetch(DEDICATION_SHEET, { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
        .then(function (text) {
          var found = readCSV(text)
            .filter(function (row) { return isToday(readDate(row[0])) && (row[1] || '').trim(); })
            .map(function (row) { return row[1].trim(); });
          if (found.length) showLines(found);
        })
        .catch(function () {});
    }
  })();

  /* =========================================================================
     5. Google Analytics (GA4) - inactive while GA4_ID is empty
     ========================================================================= */
  (function initAnalytics() {
    if (!GA4_ID) return;

    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;

    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA4_ID);
    document.head.appendChild(s);

    gtag('js', new Date());
    gtag('config', GA4_ID);

    var title = document.title;

    // Self-hosted MP4 <video> tracking: play, 25/50/75% progress, complete
    document.querySelectorAll('video').forEach(function (v) {
      var played = false;
      var completed = false;
      var marks = { 25: false, 50: false, 75: false };

      v.addEventListener('play', function () {
        if (played) return;
        played = true;
        gtag('event', 'video_start', { video_title: title, video_provider: 'mp4' });
      });

      v.addEventListener('timeupdate', function () {
        if (!v.duration || !isFinite(v.duration)) return;
        var pct = (v.currentTime / v.duration) * 100;
        [25, 50, 75].forEach(function (m) {
          if (!marks[m] && pct >= m) {
            marks[m] = true;
            gtag('event', 'video_progress', { video_title: title, video_provider: 'mp4', video_percent: m });
          }
        });
      });

      v.addEventListener('ended', function () {
        if (completed) return;
        completed = true;
        gtag('event', 'video_complete', { video_title: title, video_provider: 'mp4' });
      });
    });

    // TorahAnytime iframe container click / open tracking only (never inside iframe)
    document.querySelectorAll('iframe[src*="torahanytime.com"]').forEach(function (iframe) {
      var fired = false;
      var wrap = iframe.closest('.video-frame') || iframe.parentElement;
      if (!wrap) return;
      wrap.addEventListener('click', function () {
        if (fired) return;
        fired = true;
        gtag('event', 'torahanytime_open', { video_title: title, embed_url: iframe.src });
      });
      window.addEventListener('blur', function () {
        if (!fired && document.activeElement === iframe) {
          fired = true;
          gtag('event', 'torahanytime_open', { video_title: title, embed_url: iframe.src });
        }
      });
    });
  })();
})();
