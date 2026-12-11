/* BookNStyle, booknstyle.com: the Shop plan's chair picker (home page, #shop-plan; Dec 10 2026).
   Vanilla JS, no network, no storage. The prices come from the table in the page (its rows'
   data-tier, data-seats, data-month and data-year), the one place they are written.
   Every tier is sold on the website, monthly and yearly (owner Dec 10 2026): the result's Buy monthly
   online and Buy yearly online link to the Shop plan page with that plan chosen.
   Without JavaScript the table shows; with it, the picker and its result show in its place. */
(() => {
  'use strict';

  const root = document.querySelector('[data-shop-plan]');
  if (!root) return;

  const picker = root.querySelector('[data-plan-picker]');
  const result = root.querySelector('[data-plan-result]');
  const table = root.querySelector('[data-plan-table]');
  const rows = Array.from(root.querySelectorAll('tr[data-tier]')).map((tr) => ({
    tier: tr.dataset.tier,
    seats: Number(tr.dataset.seats),
    month: Number(tr.dataset.month),
    year: Number(tr.dataset.year),
  })).filter((r) => r.seats > 0 && r.month > 0 && r.year > 0).sort((a, b) => a.seats - b.seats);
  if (!picker || !result || !table || !rows.length) return;

  const el = (name) => result.querySelector('[data-plan-' + name + ']');
  const nameEl = el('name');
  const seatsEl = el('seats');
  const monthEl = el('month');
  const yearEl = el('year');
  const buyMonthEl = el('buy-month');
  const buyYearEl = el('buy-year');
  const buyUrl = (tier, plan) => 'https://app.booknstyle.com/shop-plan/?tier=' + encodeURIComponent(tier) + '&plan=' + plan;
  const liveEl = el('live');
  const soloEl = picker.querySelector('[data-plan-solo]');
  const dollars = (n) => '$' + n.toLocaleString('en-US');

  // The smallest plan with at least that many seats (1 or 2 chairs is Shop 2, 7 or 8 is Shop 8).
  const tierFor = (chairs) => rows.find((r) => r.seats >= chairs) || rows[rows.length - 1];

  let announce = false;
  let timer = 0;
  const show = (chairs) => {
    const t = tierFor(chairs);
    nameEl.textContent = 'Shop ' + t.seats;
    seatsEl.textContent = 'up to ' + t.seats + ' chairs';
    monthEl.textContent = dollars(t.month);
    yearEl.textContent = dollars(t.year);
    if (buyMonthEl) buyMonthEl.href = buyUrl(t.tier, 'monthly');
    if (buyYearEl) buyYearEl.href = buyUrl(t.tier, 'annual');
    if (soloEl) soloEl.hidden = chairs !== 1;
    root.dataset.chairs = String(chairs);
    if (!announce) return;
    // Read aloud once the choice settles, so arrowing through the chairs isn't talked over.
    clearTimeout(timer);
    timer = setTimeout(() => {
      liveEl.textContent = chairs + (chairs === 1 ? ' chair: ' : ' chairs: ') + 'Shop ' + t.seats + ', up to ' + t.seats +
        ' chairs. ' + dollars(t.month) + ' a month, or ' + dollars(t.year) + ' a year' +
        '.' +
        (chairs === 1 ? ' Working alone? BookNStyle Pro is $20 a month.' : '');
    }, 350);
  };

  const radios = Array.from(picker.querySelectorAll('input[type="radio"]'));
  radios.forEach((r) => r.addEventListener('change', () => {
    if (r.checked) { announce = true; show(Number(r.value)); }
  }));

  const start = radios.find((r) => r.checked) || radios[0];
  if (start) start.checked = true;
  show(start ? Number(start.value) : 1);

  picker.hidden = false;
  result.hidden = false;
  table.hidden = true;
  root.classList.add('plan--ready');
})();
