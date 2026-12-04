/* Pro guide page script. The checklist boxes work without it; here they
   also count ("4 of 11 done") and are remembered on this browser only, so
   a pro can come back to the list. Nothing is sent anywhere. */
(function () {
  'use strict';
  // Opened from the app (?from=app, lib/proGuide.ts): the pro already has
  // it, so "Get the app" steps aside.
  try {
    if (new URLSearchParams(window.location.search).get('from') === 'app') {
      document.querySelectorAll('[data-web-only]').forEach(function (el) { el.hidden = true; });
    }
  } catch (e) { /* an old browser: the button just stays */ }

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
