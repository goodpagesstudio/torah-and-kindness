/* Kindness Campaigns concept page controller (static, hash-routed detail views).
   Drop PayPal or giving URLs into GIVING_LINKS below when ready. */
(function () {
  'use strict';

  /* =========================================================================
     Easy-to-edit Giving Links Config (leave '' for placeholder state)
     ========================================================================= */
  var GIVING_LINKS = {
    'standing-with-families': {
      once:    { '18': '', '54': '', '180': '', '360': '', '1800': '', 'other': '' },
      monthly: { '18': '', '54': '', '180': '', '360': '', '1800': '', 'other': '' }
    },
    'beginning-again': {
      once:    { '18': '', '54': '', '180': '', '360': '', '1800': '', 'other': '' },
      monthly: { '18': '', '54': '', '180': '', '360': '', '1800': '', 'other': '' }
    },
    'support-our-work': {
      once:    { '18': '', '54': '', '180': '', '360': '', '1800': '', 'other': '' },
      monthly: { '18': '', '54': '', '180': '', '360': '', '1800': '', 'other': '' }
    }
  };

  var CAMPAIGNS = {
    'standing-with-families': {
      id: 'standing-with-families',
      badge: 'Ongoing Campaign',
      filter: 'ongoing',
      title: 'Standing With Individuals and Families in Israel',
      subtitle: 'Sponsoring Jewish individuals and families so they can keep stable homes and live with dignity.',
      bulletsTitle: 'Your sponsorship can go toward:',
      bullets: [
        'Rent and mortgage payments',
        'Food and groceries',
        'Electricity, water and other utilities',
        'Clothing and other expenses'
      ],
      cta: 'Sponsor a Family',
      note: ''
    },
    'beginning-again': {
      id: 'beginning-again',
      badge: 'Immigrants Campaign',
      filter: 'ongoing',
      title: 'Beginning Again in Israel',
      subtitle: 'Welcoming and strengthening families who have made aliyah, as they make their home in Eretz Yisrael.',
      bulletsTitle: 'Your sponsorship can go toward:',
      bullets: [
        'Rent and housing payments',
        'Food and groceries',
        'Setting up a home',
        'Utilities and other expenses'
      ],
      cta: 'Make a Family Feel at Home',
      note: ''
    },
    'support-our-work': {
      id: 'support-our-work',
      badge: 'Partner With Us',
      filter: 'ongoing',
      title: 'Support Our Work',
      subtitle: 'Every class we offer online is free of charge. Behind it are real costs, and as our work grows, so do those costs. Your support allows us to continue our work and keep it free for everyone.',
      bulletsTitle: 'Your gift supports:',
      bullets: [
        'Free Torah education',
        'A platform to sponsor Kindness activities and campaigns',
        'Operating costs'
      ],
      cta: 'Support Torah & Kindness',
      note: 'Monthly partners keep our work going.'
    }
  };

  var listWrap = document.getElementById('camp-list-view');
  var detailWrap = document.getElementById('camp-detail-view');
  var emptySeasonal = document.getElementById('camp-seasonal-empty');
  var chips = document.querySelectorAll('.camp-chip');
  if (!listWrap || !detailWrap) return;

  var activeFilter = 'all';
  var freq = 'monthly';
  var amount = '180';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function applyFilter(f) {
    activeFilter = f;
    chips.forEach(function (ch) {
      var on = ch.getAttribute('data-filter') === f;
      ch.classList.toggle('is-active', on);
      ch.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var visible = 0;
    listWrap.querySelectorAll('.camp-card').forEach(function (card) {
      var cat = card.getAttribute('data-filter') || 'ongoing';
      var show = f === 'all' || cat === f;
      card.hidden = !show;
      if (show) visible++;
    });
    if (emptySeasonal) emptySeasonal.hidden = visible > 0;
  }

  chips.forEach(function (ch) {
    ch.addEventListener('click', function () {
      if (location.hash) history.pushState(null, '', location.pathname);
      detailWrap.hidden = true;
      listWrap.hidden = false;
      applyFilter(ch.getAttribute('data-filter') || 'all');
    });
  });

  function renderDetail(id) {
    var c = CAMPAIGNS[id];
    if (!c) {
      detailWrap.hidden = true;
      listWrap.hidden = false;
      applyFilter(activeFilter);
      return;
    }
    var srcArt = listWrap.querySelector('.camp-card[data-id="' + id + '"] .camp-card-art');
    var artHtml = srcArt ? srcArt.innerHTML : '';

    var amounts = [
      { key: '18', label: '$18' },
      { key: '54', label: '$54' },
      { key: '180', label: '$180' },
      { key: '360', label: '$360' },
      { key: '1800', label: '$1,800' },
      { key: 'other', label: 'Other amount' }
    ];

    detailWrap.innerHTML =
      '<a class="camp-back" href="campaigns.html">&larr; Back to all campaigns</a>' +
      '<article class="camp-detail-card">' +
        '<div class="camp-detail-top">' +
          '<div class="camp-card-art">' + artHtml + '</div>' +
          '<div class="camp-detail-info">' +
            '<span class="camp-badge">' + esc(c.badge) + '</span>' +
            '<h2>' + esc(c.title) + '</h2>' +
            '<p class="camp-card-sub">' + esc(c.subtitle) + '</p>' +
            '<div class="camp-bullets-box">' +
              '<p class="camp-bullets-title">' + esc(c.bulletsTitle) + '</p>' +
              '<ul class="camp-bullets">' + c.bullets.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="give-box">' +
          '<div class="give-toggle" role="group" aria-label="Giving frequency">' +
            '<button type="button" class="give-freq' + (freq === 'once' ? ' is-active' : '') + '" data-freq="once" aria-pressed="' + (freq === 'once' ? 'true' : 'false') + '">Give once</button>' +
            '<button type="button" class="give-freq' + (freq === 'monthly' ? ' is-active' : '') + '" data-freq="monthly" aria-pressed="' + (freq === 'monthly' ? 'true' : 'false') + '">Give monthly</button>' +
          '</div>' +
          '<div class="give-amounts" role="group" aria-label="Select amount">' +
            amounts.map(function (a) {
              var on = amount === a.key;
              return '<button type="button" class="give-amt' + (on ? ' is-active' : '') + '" data-amt="' + a.key + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + a.label + '</button>';
            }).join('') +
          '</div>' +
          '<p class="give-currency">Interested in a different currency? <a href="get-involved.html#contact">Contact us</a>.</p>' +
          (c.note ? '<p class="camp-card-note" style="margin-bottom:.75rem">' + esc(c.note) + '</p>' : '') +
          '<button type="button" class="btn-pill btn-navy give-cta" id="give-cta-btn">' + esc(c.cta) + '</button>' +
          '<p class="give-status" id="give-status" role="status" aria-live="polite" hidden></p>' +
        '</div>' +
      '</article>';

    listWrap.hidden = true;
    detailWrap.hidden = false;

    var statusEl = document.getElementById('give-status');
    detailWrap.querySelectorAll('.give-freq').forEach(function (b) {
      b.addEventListener('click', function () {
        freq = b.getAttribute('data-freq');
        detailWrap.querySelectorAll('.give-freq').forEach(function (x) {
          var on = x.getAttribute('data-freq') === freq;
          x.classList.toggle('is-active', on);
          x.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        if (statusEl) statusEl.hidden = true;
      });
    });
    detailWrap.querySelectorAll('.give-amt').forEach(function (b) {
      b.addEventListener('click', function () {
        amount = b.getAttribute('data-amt');
        detailWrap.querySelectorAll('.give-amt').forEach(function (x) {
          var on = x.getAttribute('data-amt') === amount;
          x.classList.toggle('is-active', on);
          x.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        if (statusEl) statusEl.hidden = true;
      });
    });
    var ctaBtn = document.getElementById('give-cta-btn');
    if (ctaBtn) {
      ctaBtn.addEventListener('click', function () {
        var url = (GIVING_LINKS[id] && GIVING_LINKS[id][freq] && GIVING_LINKS[id][freq][amount]) || '';
        if (url) {
          window.open(url, '_blank', 'noopener');
        } else if (statusEl) {
          statusEl.textContent = 'Giving links coming soon. Please check back shortly or contact us for assistance.';
          statusEl.hidden = false;
        }
      });
    }
    var back = detailWrap.querySelector('.camp-back');
    if (back) {
      back.addEventListener('click', function (e) {
        e.preventDefault();
        history.pushState(null, '', location.pathname);
        renderDetail('');
      });
    }
  }

  function route() {
    var id = (location.hash || '').replace(/^#/, '');
    if (id && CAMPAIGNS[id]) {
      renderDetail(id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      renderDetail('');
    }
  }

  window.addEventListener('hashchange', route);
  route();
})();
