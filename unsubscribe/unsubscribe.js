// The confirm page for one-tap unsubscribe from marketing emails (item 59).
// The email's link brings the signed key (?k=). Opening the page changes
// nothing; only a tap on Unsubscribe POSTs the key to the
// marketing-unsubscribe edge function (deployed with --no-verify-jwt), which
// stops all promotional emails from BookNStyle for that one account (u1.,
// migration 330). Booking, receipt and account emails are not affected.
(() => {
  'use strict';
  const API_URL = 'https://ebrxekhmlxlccuvcwiwb.supabase.co/functions/v1/marketing-unsubscribe';
  // The same shape as UNSUBSCRIBE_KEY_PATTERN in _shared/marketingUnsubscribe.ts.
  const KEY = /^u1\.[0-9a-f]{32}\.[A-Za-z0-9_-]{43}$/;
  // The setup reminders' "Stop these reminders" key (migration 224): the same
  // shape as SETUP_STOP_KEY_PATTERN. It stops those reminders only.
  const STOP_KEY = /^s1\.[0-9a-f]{32}\.[A-Za-z0-9_-]{43}$/;
  // The "Finish your page" tips' "Stop these tips" key (migration 249): the
  // same shape as TIPS_STOP_KEY_PATTERN. It stops those tips only.
  const TIPS_KEY = /^t1\.[0-9a-f]{32}\.[A-Za-z0-9_-]{43}$/;
  // The rebooking reminders' "Stop rebooking reminders" key (migrations 260
  // and 261): the same shape as REBOOK_STOP_KEY_PATTERN. It stops those
  // reminders only.
  const REBOOK_KEY = /^b1\.[0-9a-f]{32}\.[A-Za-z0-9_-]{43}$/;
  const params = new URLSearchParams(location.search);
  const key = (params.get('k') || '').trim();
  const isTips = TIPS_KEY.test(key);
  const isRebook = REBOOK_KEY.test(key);
  const isStop = STOP_KEY.test(key) || isTips || isRebook;
  const isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

  const title = document.querySelector('[data-u-title]');
  const text = document.querySelector('[data-u-text]');
  const error = document.querySelector('[data-u-error]');
  const unsub = document.querySelector('[data-u-unsub]');
  const back = document.querySelector('[data-u-back]');
  // The gold button is the main action: Unsubscribe while asking, then Back.
  const backIsMain = () => { back.className = 'btn btn--gold'; };

  const show = (t, body) => { title.textContent = t; text.textContent = body; title.focus(); };
  const fail = (msg) => { error.textContent = msg; error.hidden = false; };

  const unsubscribed = () => {
    if (isRebook) {
      show('Rebooking reminders stopped', "We won't send any more reminders to book your next visit, by email or notification. Emails about your bookings, payments and account still come. You can turn them back on in the BookNStyle app under Notification settings. Questions? Email support@booknstyle.com.");
      unsub.hidden = true;
      backIsMain();
      return;
    }
    if (isTips) {
      show('Tips stopped', "We won't send any more tips about finishing your BookNStyle page. Important notices about your page, bookings, payments and account still come. Questions? Email support@booknstyle.com.");
      unsub.hidden = true;
      backIsMain();
      return;
    }
    if (isStop) {
      show('Reminders stopped', "We won't send any more reminders about finishing your BookNStyle page. Your page stays saved, and emails about your bookings, payments and account still come. Questions? Email support@booknstyle.com.");
      unsub.hidden = true;
      backIsMain();
      return;
    }
    show("You're unsubscribed", "All promotional emails from BookNStyle are stopped. Emails about your bookings, receipts and account still come. Questions? Email support@booknstyle.com.");
    unsub.hidden = true;
    backIsMain();
  };

  unsub.addEventListener('click', async () => {
    error.hidden = true;
    unsub.disabled = true;
    try {
      const resp = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ k: key }),
      });
      const data = await resp.json().catch(() => null);
      if (!resp.ok || !data || !data.ok) throw new Error((data && data.error) || 'Something went wrong. Please try again.');
      unsubscribed();
    } catch (e) {
      if (isTips) show("We couldn't stop the tips yet", 'Please tap Stop tips again, or reply "stop" to our email.');
      else if (isStop) show("We couldn't stop the reminders yet", 'Please tap Stop reminders again, or reply "stop" to our email.');
      else show("We couldn't unsubscribe you yet", 'Please tap Unsubscribe again, or reply "unsubscribe" to our email.');
      fail(e.message);
    } finally {
      unsub.disabled = false;
    }
  });

  // Local preview only (ignored on booknstyle.com).
  if (isLocal && params.get('preview') === 'done') { unsubscribed(); return; }

  if (isRebook) {
    show('Stop rebooking reminders?', "You'll stop getting reminders when it's time to book your next visit. Emails about your bookings, payments and account still come.");
    unsub.textContent = 'Stop reminders';
    unsub.hidden = false;
    return;
  }

  if (isTips) {
    show('Stop the tips about your page?', "You'll stop getting tips about finishing your BookNStyle page. Important notices about your page, bookings, payments and account still come.");
    unsub.textContent = 'Stop tips';
    unsub.hidden = false;
    return;
  }

  if (isStop) {
    show('Stop the reminders about your page?', "You'll stop getting reminders about finishing your BookNStyle page. Emails about your bookings, payments and account still come.");
    unsub.textContent = 'Stop reminders';
    unsub.hidden = false;
    return;
  }

  if (!KEY.test(key)) {
    show("This link isn't complete", 'Please use the Unsubscribe link in your BookNStyle email, or reply "unsubscribe" to that email.');
    backIsMain();
    return;
  }
  unsub.hidden = false;
})();
