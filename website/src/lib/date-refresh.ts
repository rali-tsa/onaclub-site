// Сайтът се публикува само когато някой промени нещо в CMS-а, затова частите,
// които зависят от днешната дата, се оправят тук, в браузъра на посетителя:
// лентата най-горе, „остават X дни“, следващото събитие на началната страница,
// „Какво следва“, препоръките, сезонът и страницата на минало събитие.

const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Sofia' }).format(new Date());
const toUTC = (s: string) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const isPast = (el: HTMLElement) => !!el.dataset.date && el.dataset.date < today;

// 1. Карти на събития, чиято дата е минала (списъци, „Какво следва“, препоръки).
document.querySelectorAll<HTMLElement>('.ecard[data-date]').forEach((c) => {
  if (isPast(c)) (c.closest<HTMLElement>('.nf') ?? c).remove();
});
document.querySelectorAll<HTMLElement>('[data-hide-empty]').forEach((s) => {
  if (!s.querySelector('.ecard')) s.remove();
});
document.querySelectorAll<HTMLElement>('[data-empty-msg]').forEach((m) => {
  if (!m.parentElement?.querySelector('.ecard')) m.hidden = false;
});

// 2. Лентата най-горе: първото събитие, което още предстои.
const bar = document.querySelector<HTMLElement>('[data-bar-events]');
if (bar) {
  const list: { date: string; text: string; link: string }[] = JSON.parse(bar.dataset.barEvents!);
  const next = list.find((e) => e.date >= today);
  if (!next) bar.remove();
  else {
    bar.querySelector('[data-bar-text]')!.textContent = next.text;
    bar.querySelector<HTMLAnchorElement>('[data-bar-link]')!.href = next.link;
  }
}

// 3. Началната страница: голямото събитие и „Какво следва“.
const feats = [...document.querySelectorAll<HTMLElement>('[data-feat]')].filter((f) => {
  if (isPast(f)) { f.remove(); return false; }
  return true;
});
if (feats.length) {
  const pick = feats.find((f) => f.dataset.featured === '1') ?? feats[0];
  feats.forEach((f) => (f.hidden = f !== pick));
  const cards = [...document.querySelectorAll<HTMLElement>('.nf')];
  let shown = 0;
  cards.forEach((c) => {
    const show = c.dataset.slug !== pick.dataset.slug && shown < 4;
    c.hidden = !show;
    if (show) shown++;
  });
  if (shown === 0) document.querySelector('[data-next-four]')?.remove();
}

// 4. „Следващото събитие · остават X дни“.
document.querySelectorAll<HTMLElement>('[data-days]').forEach((el) => {
  const n = Math.round((toUTC(el.dataset.days!) - toUTC(today)) / 86400000);
  el.textContent = n > 0 ? `Следващото събитие · остават ${n} ${n === 1 ? 'ден' : 'дни'}` : n === 0 ? 'Следващото събитие · днес' : 'Следващото събитие';
});

// 5. Сезонът (септември–август).
document.querySelectorAll<HTMLElement>('[data-season]').forEach((el) => {
  const [y, m] = today.split('-').map(Number);
  const start = m >= 9 ? y : y - 1;
  el.textContent = `${start}/${String((start + 1) % 100).padStart(2, '0')}`;
});

// 6. Страница на събитие, което вече е минало.
const ev = document.querySelector<HTMLElement>('[data-event-page]');
if (ev && isPast(ev)) {
  document.querySelectorAll('[data-upcoming-only]').forEach((el) => el.remove());
  ev.querySelector<HTMLElement>('[data-past-tag]')?.removeAttribute('hidden');
}
