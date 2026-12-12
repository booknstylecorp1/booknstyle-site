/* Pro guide page script. The checklist boxes work without it; here they
   also count ("4 of 11 done") and are remembered on this browser only, so
   a pro can come back to the list. Nothing is sent anywhere. */
(function () {
  'use strict';
  // Opened from the app (?from=app, lib/proGuide.ts, or from the Help
  // Center in the app): the reader stays inside the guide and the Help
  // Center, as help.js does there. "Get the app", the footer's Explore links
  // (the home page, with prices and the plan; Google Play rules) and its Help
  // and legal list (the app has its own legal screens) are hidden; the logo
  // goes to the Help Center hub; links to the guides and the Help Center keep
  // the mark, and any other link to this site is hidden.
  try {
    if (new URLSearchParams(window.location.search).get('from') === 'app') {
      document.querySelectorAll('[data-web-only]').forEach(function (el) { el.hidden = true; });
      document.querySelectorAll('a[data-app-href]').forEach(function (a) {
        a.setAttribute('href', a.getAttribute('data-app-href'));
        a.setAttribute('aria-label', 'BookNStyle Help Center');
      });
      document.querySelectorAll('a[href]').forEach(function (a) {
        var h = a.getAttribute('href');
        if (!h || h.charAt(0) === '#' || /^(mailto:|https?:)/.test(h)) return;
        var u = new URL(h, window.location.href);
        if (u.pathname.indexOf('/help/') === 0 || u.pathname.indexOf('/guides/') === 0) {
          u.searchParams.set('from', 'app');
          a.setAttribute('href', u.pathname + u.search + u.hash);
        } else {
          var li = a.closest('li');
          (li || a).hidden = true;
        }
      });
    }
  } catch (e) { /* an old browser: the page just stays as on the web */ }

  var list = document.querySelector('[data-checklist]');
  if (!list) return;
  var key = 'bns-guide-' + (list.getAttribute('data-checklist') || 'list');
  var boxes = Array.prototype.slice.call(list.querySelectorAll('input[type="checkbox"]'));
  var progress = document.querySelector('[data-progress]');

  var saved = [];
  try { saved = JSON.parse(window.localStorage.getItem(key) || '[]') || []; } catch (e) { saved = []; }
  boxes.forEach(function (box) { if (saved.indexOf(box.value) !== -1) box.checked = true; });

  function update() {
    var done = boxes.filter(function (box) { return box.checked; });
    if (progress) {
      progress.textContent = done.length === boxes.length
        ? 'All ' + boxes.length + ' done. Your page is ready to share.'
        : done.length + ' of ' + boxes.length + ' done';
      progress.hidden = false;
    }
    try { window.localStorage.setItem(key, JSON.stringify(done.map(function (box) { return box.value; }))); } catch (e) { /* private mode: still works for this visit */ }
  }

  boxes.forEach(function (box) { box.addEventListener('change', update); });
  update();
})();
