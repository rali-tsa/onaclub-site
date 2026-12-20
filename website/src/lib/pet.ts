// @ts-nocheck
/* Неста: поведението на кученцето. Текстовете идват от админ панела (виж components/Pet.astro).
   Не ползва бисквитки. Помни само дали посетителката я е скрила (localStorage „ona-pet-hidden“),
   защото тя сама го е поискала – описано е на страницата „Бисквитки“. */

function nesta(pose) {
  const D = '#3a2622', F = '#140b0a', T = '#c8783e', P = '#f4c2c9', R = '#a21216', E = '#e8a0a8', B = '#6b3a1f', G = '#f2c14e', GD = '#c8901c';
  const POSES = {
    sit:   { tf: { bodyall: 'rotate(-22 92 104)', legFF: 'rotate(22 81 72)', legFN: 'rotate(22 90 74)', head: 'rotate(16 92 60)' },
             hide: ['legBF', 'legBN', 'bed', 'zzz', 'eyes-closed', 'eyes-happy', 'tongue'] },
    walk:  { tf: { legBF: 'rotate(18 45 72)', legFF: 'rotate(-18 81 72)', legBN: 'rotate(-18 54 74)', legFN: 'rotate(18 90 74)' },
             hide: ['haunch', 'bed', 'zzz', 'eyes-closed', 'eyes-happy', 'tongue'] },
    happy: { tf: { tail: 'rotate(14 36 60)' }, hide: ['haunch', 'bed', 'zzz', 'eyes-open', 'eyes-closed'] },
    sleep: { tf: { bodyall: 'translate(0 10)', legBF: 'translate(0 72) scale(1 .3) translate(0 -72)', legFF: 'translate(0 72) scale(1 .3) translate(0 -72)',
                   legBN: 'translate(0 74) scale(1 .3) translate(0 -74)', legFN: 'translate(0 74) scale(1 .3) translate(0 -74)',
                   head: 'translate(0 8) rotate(6 92 60)', tail: 'rotate(-105 36 60)' },
             hide: ['haunch', 'shadow', 'eyes-open', 'eyes-happy', 'tongue'] },
    eat:   { tf: { head: 'translate(0 10) rotate(30 92 60)' }, hide: ['haunch', 'bed', 'zzz', 'eyes-open', 'eyes-happy', 'tongue'] },
  };
  const S = pose ? POSES[pose] : null;
  // el(ключ, класове, съдържание): в анимираната версия слага клас, в неподвижната – трансформация или нищо
  const el = (key, cls, inner) => {
    if (S && S.hide.includes(key)) return '';
    const attr = S ? (S.tf[key] ? ` transform="${S.tf[key]}"` : '') : ` class="${cls}"`;
    return `<g${attr}>${inner}</g>`;
  };
  const leg = (key, cls, x, col, y, h) => el(key, `leg ${cls}`,
    `<rect x="${x}" y="${y}" width="10" height="${h}" rx="5" fill="${col}"/><rect x="${x}" y="${y + h - 12}" width="10" height="12" rx="5" fill="${T}"/><ellipse cx="${x + 6}" cy="${y + h - 2}" rx="6.5" ry="3.4" fill="${T}"/>`);
  const dots = Array.from({ length: 10 }, (_, i) => `<circle cx="${21 + i * 10}" cy="98.5" r="1.8" fill="${P}"/>`).join('');
  return [
    el('shadow', 'shadow', `<ellipse cx="66" cy="105" rx="40" ry="4.5" fill="${R}" fill-opacity="0.15"/>`),
    el('bed', 'bed', `<ellipse cx="66" cy="107" rx="58" ry="4" fill="${R}" fill-opacity="0.15"/><ellipse cx="66" cy="88" rx="56" ry="15" fill="${R}"/><ellipse cx="66" cy="92" rx="47" ry="9" fill="${P}"/>`),
    el('bodyall', 'bodyall', [
      `<g${S ? (S.tf.tail ? ` transform="${S.tf.tail}"` : '') : ' class="tail"'}><path d="M36 60 C 26 50, 24 36, 33 26" fill="none" stroke="${D}" stroke-width="6.5" stroke-linecap="round"/></g>`,
      leg('legBF', 'leg-b back', 40, F, 72, 30),
      leg('legFF', 'leg-a front', 76, F, 72, 30),
      el('breathe', 'breathe', `<ellipse cx="62" cy="66" rx="28" ry="17" fill="${D}"/><path d="M76 54 Q 90 46 98 56 L 97 72 Q 88 78 79 75 Z" fill="${D}"/><ellipse cx="64" cy="78.5" rx="15" ry="4.8" fill="${T}"/>`),
      leg('legBN', 'leg-a back', 49, D, 74, 28),
      leg('legFN', 'leg-b front', 85, D, 74, 28),
      el('collar', 'collar',
        `<path d="M76 57 Q 87 70 101 63" fill="none" stroke="${R}" stroke-width="4.6" stroke-linecap="round"/><circle cx="89" cy="67.6" r="1.6" fill="none" stroke="${G}" stroke-width="1.2"/>` +
        `<g transform="translate(89 74) scale(1.3) translate(-89 -74)"><path d="M89 70.5 c -2.4 -3.2 -7.4 -1.5 -5.2 2.8 L 89 77.6 L 94.2 73.3 c 2.2 -4.3 -2.8 -6 -5.2 -2.8 z" fill="${G}" stroke="${GD}" stroke-width="1.2"/>` +
        `<path d="M85.6 72.2 q0.6 -1.6 2.2 -1.2" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/></g>`),
      el('sparkle', 'sparkle', `<path d="M98 66 Q 98.5 69.5 102 70 Q 98.5 70.5 98 74 Q 97.5 70.5 94 70 Q 97.5 69.5 98 66 Z" fill="#fff" stroke="${G}" stroke-width="0.8"/>`),
      el('head', 'head', [
        `<path d="M84 28 Q 74 8 80 1 Q 94 6 99 22 Z" fill="${F}"/><path d="M85 24 Q 80 11 83 6 Q 91 10 94 20 Z" fill="${E}"/>`,
        `<circle cx="100" cy="40" r="24" fill="${D}"/><path d="M80 34 Q 84 18 100 16 Q 88 22 86 36 Z" fill="#4b3129"/>`,
        `<path d="M104 18 Q 110 -2 121 0 Q 126 14 121 30 Z" fill="${D}"/><path d="M108 18 Q 113 5 119 5 Q 121 14 118 25 Z" fill="${E}"/>`,
        `<ellipse cx="113" cy="50" rx="12.5" ry="9.5" fill="${T}"/><ellipse cx="123.5" cy="46" rx="4.4" ry="3.4" fill="${F}"/><ellipse cx="122.3" cy="44.8" rx="1.4" ry="0.9" fill="#fff" fill-opacity=".55"/><ellipse cx="93.5" cy="30.6" rx="3.4" ry="2.2" transform="rotate(-14 93.5 30.6)" fill="${T}"/><ellipse cx="110.5" cy="30.6" rx="3.4" ry="2.2" transform="rotate(14 110.5 30.6)" fill="${T}"/>`,
        el('eyes-open', 'eyes-open',
          `<ellipse cx="94.5" cy="40" rx="4.6" ry="5" fill="#16211a"/><ellipse cx="110" cy="40" rx="4.6" ry="5" fill="#16211a"/>` +
          `<path d="M90.6 41.6 Q 94.5 46.4 98.4 41.6 Q 94.5 44.2 90.6 41.6 Z" fill="#4d7a58"/><path d="M106.1 41.6 Q 110 46.4 113.9 41.6 Q 110 44.2 106.1 41.6 Z" fill="#4d7a58"/>` +
          `<circle cx="96.2" cy="38" r="1.9" fill="#fff"/><circle cx="111.7" cy="38" r="1.9" fill="#fff"/>` +
          `<circle cx="93" cy="42.2" r="0.9" fill="#fff"/><circle cx="108.5" cy="42.2" r="0.9" fill="#fff"/>`),
        el('eyes-closed', 'eyes-closed', `<g fill="none" stroke="${T}" stroke-width="2.6" stroke-linecap="round"><path d="M91 39 q4.5 3.5 9 0"/><path d="M105.5 39 q4.5 3.5 9 0"/></g>`),
        el('eyes-happy', 'eyes-happy', `<g fill="none" stroke="${T}" stroke-width="2.8" stroke-linecap="round"><path d="M91 40 q4.5 -6.5 9 0"/><path d="M105.5 40 q4.5 -6.5 9 0"/></g>`),
        el('tongue', 'tongue', `<path d="M115 55 q3 9 6 0 z" fill="#e0707c"/>`),
        `<path d="M114 54 q3.5 3.2 7 0" fill="none" stroke="${F}" stroke-width="1.8" stroke-linecap="round"/>`,
      ].join('')),
    ].join('')),
    el('haunch', 'haunch', `<ellipse cx="50" cy="91" rx="15" ry="12" fill="#4b3129"/><ellipse cx="58" cy="101.5" rx="8" ry="3.8" fill="${T}"/>`),
    el('bed', 'bed', `<rect x="10" y="92" width="112" height="13" rx="6.5" fill="${R}"/>${dots}<rect x="16" y="103" width="100" height="4.5" rx="2.2" fill="${B}"/>`),
    el('zzz', 'zzz', `<path d="M112 2 h8 l-8 9 h8 M124 -6 h6 l-6 7 h6" fill="none" stroke="${R}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`),
  ].join('');
}

const dataEl = document.getElementById('pet-data');
if (dataEl) start(JSON.parse(dataEl.textContent || '{}'));

function start(CFG) {
  const $ = (id) => document.getElementById(id);
  const stage = $('pet'), wrap = $('pet-wrap'), body = $('pet-body'), bubble = $('pet-bubble'), treat = $('pet-treat'), callBtn = $('pet-call');
  $('pet-svg').innerHTML = nesta();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HIDDEN_KEY = 'ona-pet-hidden';
  const isHidden = () => { try { return localStorage.getItem(HIDDEN_KEY) === '1'; } catch { return false; } };
  const setHidden = (v) => { try { v ? localStorage.setItem(HIDDEN_KEY, '1') : localStorage.removeItem(HIDDEN_KEY); } catch {} };
  const fill = (s = '', extra = {}) => s.replace(/\{име\}/g, CFG.name).replace(/\{дни\}/g, extra.days ?? '').replace(/\{събитие\}/g, extra.title ?? '');
  const pick = (a) => (a && a.length ? a[Math.floor(Math.random() * a.length)] : '');
  const rand = (a, b) => a + Math.random() * (b - a);

  let x = 0, target = null, pose = 'sit', until = 0, nextTalk = Infinity, lastTouch = Date.now(), goingForTreat = false, hurry = false, bubbleTimer;
  const petW = () => wrap.offsetWidth;
  const maxX = () => Math.max(0, innerWidth - petW() - 50);
  function setPose(p, ms) { pose = p; stage.dataset.pose = p; until = ms ? Date.now() + ms : 0; }
  function place() {
    wrap.style.transform = `translateX(${x}px)`;
    if (treat.dataset.x) treat.style.left = treat.dataset.x + 'px';
  }

  /* Ако долу на екрана има залепена лента (напр. „Купи билет“ на телефон), Неста стъпва върху нея. */
  const lifts = [...document.querySelectorAll('[data-pet-lift]')];
  function lift() {
    let h = 0;
    for (const el of lifts) {
      if (!el.isConnected || !el.offsetHeight) continue;
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > innerHeight - 4) h = Math.max(h, innerHeight - r.top);
    }
    stage.style.bottom = h + 'px';
  }

  function say(text, url) {
    if (!text) return;
    clearTimeout(bubbleTimer);
    bubble.textContent = text;
    if (url) bubble.href = url; else bubble.removeAttribute('href');
    bubble.classList.toggle('edge-l', x < 80);
    bubble.classList.toggle('edge-r', x > innerWidth - petW() - 140);
    bubble.classList.add('show');
    bubbleTimer = setTimeout(() => bubble.classList.remove('show'), url ? 7000 : 4500);
    nextTalk = Date.now() + rand(20000, 35000);
  }
  function eventLine() {
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Sofia' }).format(new Date());
    const e = (CFG.events || []).find((ev) => ev.date >= today);
    if (!e) return null;
    const days = Math.round((Date.parse(e.date) - Date.parse(today)) / 864e5);
    if (days > 45) return null;
    const t = days === 0 ? CFG.eventToday : days === 1 ? CFG.eventTomorrow : CFG.eventPhrase;
    return { text: fill(t, { days, title: e.title }), url: e.url };
  }
  function chatter() {
    const ev = eventLine();
    if (ev && (Math.random() < 0.35 || !CFG.phrases.length)) say(ev.text, ev.url); else say(fill(pick(CFG.phrases)));
  }
  function hearts(n = 4) {
    for (let i = 0; i < n; i++) {
      const h = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      h.setAttribute('viewBox', '0 0 24 24'); h.setAttribute('aria-hidden', 'true'); h.classList.add('pet-heart');
      h.innerHTML = '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="#a21216"/>';
      h.style.left = rand(10, petW() - 30) + 'px'; h.style.bottom = rand(60, 90) + 'px';
      h.style.animationDelay = i * 0.12 + 's';
      wrap.appendChild(h); setTimeout(() => h.remove(), 1800);
    }
  }
  function happy(text) {
    lastTouch = Date.now(); target = null; goingForTreat = false;
    setPose('happy', 2200); hearts(); say(text);
  }
  function walkTo(tx) {
    target = Math.min(maxX(), Math.max(0, tx));
    if (reduce) { x = target; place(); arrive(); return; }
    stage.classList.toggle('left', target < x);
    setPose('walk');
  }
  function arrive() {
    target = null; hurry = false;
    if (goingForTreat) {
      goingForTreat = false;
      setPose('eat', 2000);
      treat.classList.add('gone');
      setTimeout(() => { treat.setAttribute('hidden', ''); delete treat.dataset.x; happy(fill(pick(CFG.snackPhrases))); }, 2000);
    } else setPose('sit', rand(3000, 8000));
  }

  /* Копчетата (кокалче и ×) остават видими известно време */
  let toolsTimer;
  function openTools(ms) {
    wrap.classList.add('tools-open');
    clearTimeout(toolsTimer);
    toolsTimer = setTimeout(() => wrap.classList.remove('tools-open'), ms);
  }
  wrap.addEventListener('pointerenter', () => openTools(6000));
  wrap.addEventListener('pointermove', () => openTools(6000));
  wrap.querySelector('.pet-tools').addEventListener('click', () => openTools(10000));

  /* Галене: клик/докосване или „чесане“ с мишката */
  body.addEventListener('click', () => { openTools(10000); happy(fill(pick(CFG.petPhrases))); });
  let rub = 0, lastPX = null, lastRub = 0;
  body.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (lastPX !== null) rub += Math.abs(e.clientX - lastPX);
    lastPX = e.clientX;
    if (rub > 260 && Date.now() - lastRub > 3000) { rub = 0; lastRub = Date.now(); happy(fill(pick(CFG.petPhrases))); }
  });
  body.addEventListener('pointerleave', () => { rub = 0; lastPX = null; });

  /* Кокалче: пада до нея, тя отива и го изяжда */
  $('pet-give').addEventListener('click', () => {
    lastTouch = Date.now();
    let tx = x + (Math.random() < 0.5 ? -1 : 1) * rand(120, 240);
    if (tx < 20 || tx > maxX() + 40) tx = x + (tx < 20 ? 1 : -1) * rand(120, 240);
    tx = Math.min(maxX() + 40, Math.max(20, tx));
    treat.dataset.x = tx; treat.removeAttribute('hidden');
    treat.classList.remove('gone', 'drop'); void treat.getBoundingClientRect(); treat.classList.add('drop');
    place();
    goingForTreat = true;
    walkTo(tx < x ? tx - petW() * 0.15 : tx - petW() * 0.78);
  });

  /* Тича към клик на нивото на пода. Кликове по линкове и бутони не я викат. */
  document.addEventListener('click', (e) => {
    if (stage.hidden || goingForTreat) return;
    if (e.target.closest('a, button, input, select, textarea, label, summary, dialog, [role="button"]')) return;
    const floor = innerHeight - (parseFloat(stage.style.bottom) || 0);
    if (e.clientY < floor - wrap.offsetHeight - 40 || e.clientY > floor) return;
    lastTouch = Date.now();
    const mark = document.createElement('div');
    mark.className = 'pet-mark';
    mark.style.left = e.clientX + 'px'; mark.style.top = e.clientY + 'px';
    mark.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><g fill="#f4c2c9" stroke="#a21216" stroke-width="1.2"><ellipse cx="12" cy="16" rx="5" ry="4"/><circle cx="6" cy="10" r="2.2"/><circle cx="10" cy="6.5" r="2.2"/><circle cx="14" cy="6.5" r="2.2"/><circle cx="18" cy="10" r="2.2"/></g></svg>';
    document.body.appendChild(mark);
    setTimeout(() => mark.remove(), 1200);
    hurry = true;
    walkTo(e.clientX - petW() / 2);
  });

  /* Скриване (помни се) и повикване обратно */
  $('pet-hide').addEventListener('click', () => { stage.hidden = true; callBtn.hidden = false; setHidden(true); callBtn.focus(); });
  callBtn.addEventListener('click', () => { stage.hidden = false; callBtn.hidden = true; setHidden(false); happy(fill(CFG.welcomeBack)); body.focus(); });

  let last = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!stage.hidden) {
      const t = Date.now();
      if (pose === 'walk' && target !== null) {
        const speed = goingForTreat ? 140 : hurry ? 115 : 70;
        const step = Math.sign(target - x) * speed * dt;
        if (Math.abs(target - x) <= Math.abs(step)) { x = target; arrive(); } else x += step;
        place();
      } else if (until && t > until) {
        if (pose === 'happy' || pose === 'eat') setPose('sit', rand(2000, 5000));
        else if (pose === 'sleep') setPose('sit', rand(2000, 4000));
        else if (pose === 'sit') {
          if (t - lastTouch > 40000 && Math.random() < 0.4) setPose('sleep', rand(15000, 30000));
          else if (!reduce) walkTo(rand(0, maxX()));
          else setPose('sit', rand(4000, 8000));
        }
      }
      if (t > nextTalk && pose !== 'sleep' && pose !== 'eat') chatter();
    }
    requestAnimationFrame(tick);
  }

  /* Старт. Поздравява само когато някой идва в сайта отвън, не на всяка страница. */
  x = Math.min(maxX(), innerWidth * 0.62); place();
  setPose('sit', 4000);
  if (isHidden()) callBtn.hidden = false; else stage.hidden = false;
  lift();
  addEventListener('scroll', lift, { passive: true });
  addEventListener('resize', () => { x = Math.min(x, maxX()); place(); lift(); });
  let fromOutside = true;
  try { fromOutside = !document.referrer || new URL(document.referrer).origin !== location.origin; } catch {}
  setTimeout(() => {
    if (stage.hidden) return;
    if (fromOutside) say(fill(CFG.greeting)); else nextTalk = Date.now() + rand(8000, 15000);
  }, 1200);
  requestAnimationFrame(tick);
}
