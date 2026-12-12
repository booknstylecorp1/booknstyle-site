/* BookNStyle Help Center script. Everything works without it (the topic
   cards, the questions and their answers); here it adds:
   - search on the hub, over help-index.js, inside this page only (nothing is
     sent anywhere, so the page's Content-Security-Policy stays 'self');
   - opening the question a link points to (#a-question);
   - for ?from=app (the app's Help Center row, lib/helpCenter.ts in the app
     repo): the reader stays inside the Help Center. Nothing that leads to the
     home page shows (it has prices and the plan, and the Android app may not
     link there, Google Play rules): the logo goes to the Help Center hub,
     everything marked data-web-only (the footer's Explore links, Get the app)
     is hidden, and links to Help Center pages and the pro guide keep the
     mark. */
(function () {
  'use strict';

  var fromApp = false;
  try { fromApp = new URLSearchParams(window.location.search).get('from') === 'app'; } catch (e) { /* old browser */ }

  if (fromApp) {
    document.querySelectorAll('[data-web-only]').forEach(function (el) { el.hidden = true; });
  }

  /** A Help Center address, with the app mark when the page was opened from the app. */
  function helpHref(href) {
    if (!fromApp) return href;
    try {
      var u = new URL(href, window.location.href);
      if (u.origin === window.location.origin && (u.pathname.indexOf('/help/') === 0 || u.pathname.indexOf('/guides/') === 0)) {
        u.searchParams.set('from', 'app');
        return u.pathname + u.search + u.hash;
      }
    } catch (e) { /* leave it */ }
    return href;
  }
  if (fromApp) {
    document.querySelectorAll('a[data-app-href]').forEach(function (a) {
      a.setAttribute('href', a.getAttribute('data-app-href'));
      a.setAttribute('aria-label', 'BookNStyle Help Center');
    });
    document.querySelectorAll('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (!h || h.charAt(0) === '#' || /^(mailto:|https?:)/.test(h)) return;
      var to = helpHref(h);
      // Any other page of this site (the home page) is not for the app's reader.
      if (to.indexOf('from=app') === -1) {
        var li = a.closest('li');
        (li || a).hidden = true;
      } else a.setAttribute('href', to);
    });
  }

  // Open the question in the address (#a-question), and any linked to later.
  function openTarget() {
    var id = decodeURIComponent((window.location.hash || '').slice(1));
    if (!id) return;
    var el = document.getElementById(id);
    if (el && el.tagName === 'DETAILS') {
      el.open = true;
      el.scrollIntoView({ block: 'start' });
    }
  }
  openTarget();
  window.addEventListener('hashchange', openTarget);

  // ---------------------------------------------------------------- search
  var form = document.querySelector('[data-search]');
  var index = window.BNS_HELP_INDEX;
  if (!form || !index || !index.length) return;
  var input = form.querySelector('input');
  var list = document.querySelector('[data-results]');
  var count = document.querySelector('[data-count]');
  form.hidden = false;

  var STOP = ['a', 'an', 'and', 'are', 'can', 'do', 'does', 'for', 'how', 'i', 'if', 'in', 'is', 'it', 'me', 'my', 'of', 'on', 'or', 'the', 'to', 'what', 'when', 'where', 'who', 'why', 'will', 'with', 'you', 'your'];

  function norm(s) {
    s = String(s).toLowerCase();
    if (s.normalize) s = s.normalize('NFD').replace(/[̀-ͯ]/g, '');
    return s.replace(/['’]/g, '').replace(/[^a-z0-9@$.]+/g, ' ').replace(/(^|\s)[.]+|[.]+(\s|$)/g, ' ').trim();
  }
  function words(s) { return norm(s).split(/\s+/).filter(Boolean); }

  var docs = index.map(function (e) {
    return { e: e, q: words(e.q), t: words(e.t + ' ' + e.g), a: words(e.a) };
  });

  function hits(list, token) {
    for (var i = 0; i < list.length; i++) if (list[i].indexOf(token) === 0) return true;
    return false;
  }

  function search(query) {
    var tokens = words(query);
    var meaningful = tokens.filter(function (t) { return STOP.indexOf(t) === -1; });
    if (meaningful.length) tokens = meaningful;
    if (!tokens.length) return [];
    var out = [];
    docs.forEach(function (d, i) {
      var score = 0;
      for (var k = 0; k < tokens.length; k++) {
        var t = tokens[k];
        var inQ = hits(d.q, t), inT = hits(d.t, t), inA = hits(d.a, t);
        if (!inQ && !inT && !inA) return; // every word must be found
        score += (inQ ? 6 : 0) + (inT ? 2 : 0) + (inA ? 1 : 0);
      }
      out.push({ d: d, score: score, i: i });
    });
    out.sort(function (x, y) { return y.score - x.score || x.i - y.i; });
    return out.slice(0, 12).map(function (r) { return { e: r.d.e, tokens: tokens }; });
  }

  // Text with the searched words marked, built from text nodes (no HTML from the index).
  function marked(text, tokens) {
    var frag = document.createDocumentFragment();
    var re;
    try {
      re = new RegExp('\\b(' + tokens.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'gi');
    } catch (e) { frag.appendChild(document.createTextNode(text)); return frag; }
    var last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      var mk = document.createElement('mark');
      mk.textContent = m[0];
      frag.appendChild(mk);
      last = m.index + m[0].length;
      if (m[0].length === 0) re.lastIndex++;
    }
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    return frag;
  }

  function snippet(text) {
    return text.length > 180 ? text.slice(0, text.lastIndexOf(' ', 177)) + '...' : text;
  }

  function render() {
    var q = input.value.trim();
    while (list.firstChild) list.removeChild(list.firstChild);
    if (!q) { list.hidden = true; count.hidden = true; return; }
    var results = search(q);
    results.forEach(function (r) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = helpHref(r.e.u);
      var qs = document.createElement('span'); qs.className = 'hc-r__q'; qs.appendChild(marked(r.e.q, r.tokens));
      var as = document.createElement('span'); as.className = 'hc-r__a'; as.appendChild(marked(snippet(r.e.a), r.tokens));
      var ts = document.createElement('span'); ts.className = 'hc-r__t'; ts.textContent = r.e.g + ', ' + r.e.t;
      a.appendChild(qs); a.appendChild(as); a.appendChild(ts);
      li.appendChild(a);
      list.appendChild(li);
    });
    list.hidden = results.length === 0;
    count.textContent = results.length === 0
      ? 'No answers found. Try another word, or contact support below.'
      : results.length === 1 ? '1 answer' : results.length + ' answers';
    count.hidden = false;
  }

  var timer = 0;
  input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(render, 80); });
  input.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { input.value = ''; render(); }
  });
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    render();
    var first = list.querySelector('a');
    if (first) first.focus();
  });

  try {
    var start = new URLSearchParams(window.location.search).get('q');
    if (start) { input.value = start; render(); }
  } catch (e) { /* old browser */ }
})();
