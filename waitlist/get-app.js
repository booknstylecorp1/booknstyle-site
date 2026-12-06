/* booknstyle.com/waitlist, the Get the app page (Dec 2026). No network
   calls, nothing stored. Shows the right line for the link that brought the
   visitor here and carries their link tags to the pro join page:
     ?ref=CODE                     a friend's old waitlist link: "A friend sent you."
                                   (the waitlist reward is closed: no credit is promised)
     ?role=pro&utm_campaign=ask_*  a client's "Message your pro" text
   The store order and the pro wording are set in the page's head. */
(() => {
  'use strict';
  let q;
  try { q = new URLSearchParams(window.location.search); } catch (e) { return; }
  const role = (q.get('role') || '').toLowerCase();
  const ref = (q.get('ref') || '').trim().toUpperCase();
  const campaign = (q.get('utm_campaign') || '').toLowerCase();
  const show = (sel) => { const el = document.querySelector(sel); if (el) el.hidden = false; };

  if (role === 'pro') {
    if (campaign.startsWith('ask_')) show('[data-ga-asked]');
  } else if (/^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{7}$/.test(ref)) {
    show('[data-ga-friend]');
  }

  // The visitor's own link tags (each cut to 100 characters) replace the page's.
  const link = document.querySelector('[data-ga-pro-link]');
  if (link && q.has('utm_source')) {
    try {
      const url = new URL(link.href);
      for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
        url.searchParams.delete(k);
        const v = (q.get(k) || '').slice(0, 100);
        if (v) url.searchParams.set(k, v);
      }
      link.href = url.toString();
    } catch (e) { /* keep the link as written */ }
  }
})();
