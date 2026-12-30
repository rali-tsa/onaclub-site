/** Клиентска логика: формите за бюлетина и поп-ъпът при „Купи билет“. */
const STARTED = Date.now();
const SUB_KEY = 'ona_subscribed';
const DISMISS_KEY = 'ona_popup_dismissed';

export async function subscribe(form: HTMLFormElement): Promise<{ ok: boolean; message: string; confirm?: boolean }> {
  const data = new FormData(form);
  const email = String(data.get('email') || '').trim();
  const consent = data.get('consent') === 'on';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, message: 'Провери имейла си.' };
  if (!consent) return { ok: false, message: 'Отбележи съгласието, за да те запишем.' };
  try {
    const res = await fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        consent,
        source: form.dataset.source || 'site',
        page: location.pathname,
        website: data.get('website') || '',
        elapsed: Date.now() - STARTED,
      }),
    });
    if (!res.ok) throw new Error(String(res.status));
    try { localStorage.setItem(SUB_KEY, '1'); } catch {}
    const out = await res.json().catch(() => ({}));
    if (out.confirm === false) return { ok: true, confirm: false, message: 'Готово! Вече си в списъка.' };
    return { ok: true, confirm: true, message: 'Готово! Провери пощата си и потвърди абонамента.' };
  } catch {
    return { ok: false, message: 'Нещо се обърка. Опитай пак след малко.' };
  }
}

function setMsg(form: HTMLFormElement, text: string) {
  const m = form.querySelector<HTMLElement>('.msg');
  if (m) m.textContent = text;
}

// Обикновени форми (футър)
document.querySelectorAll<HTMLFormElement>('form[data-subscribe]').forEach((form) => {
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const btn = form.querySelector<HTMLButtonElement>('button[type=submit]');
    btn?.setAttribute('disabled', '');
    const r = await subscribe(form);
    btn?.removeAttribute('disabled');
    if (r.ok) { location.href = r.confirm === false ? '/blagodarim?confirmed=1' : '/blagodarim'; return; }
    setMsg(form, r.message);
  });
});

// Поп-ъп при „Купи билет“ / „Напомни ми“
const dialog = document.getElementById('nl-popup') as HTMLDialogElement | null;
if (dialog) {
  const form = dialog.querySelector('form') as HTMLFormElement;
  const skip = dialog.querySelector<HTMLAnchorElement>('[data-skip]')!;
  const submitBtn = dialog.querySelector<HTMLButtonElement>('button[type=submit]')!;
  let target = '';
  const isExternal = () => !!target && new URL(target, location.href).host !== location.host;

  const recentlyDismissed = () => {
    try { return Date.now() - Number(localStorage.getItem(DISMISS_KEY) || 0) < 3 * 86400000; } catch { return false; }
  };
  const subscribed = () => { try { return localStorage.getItem(SUB_KEY) === '1'; } catch { return false; } };

  document.addEventListener('click', (ev) => {
    const a = (ev.target as HTMLElement).closest<HTMLAnchorElement>('a[data-ticket], a[data-remind]');
    if (!a) return;
    const isRemind = a.hasAttribute('data-remind');
    target = isRemind ? '' : a.href;
    if (!isRemind && (subscribed() || recentlyDismissed())) return; // отиваме направо към билетите
    ev.preventDefault();
    submitBtn.textContent = target ? 'Абонирай ме и продължи към билетите' : 'Абонирай ме';
    skip.textContent = target ? 'Продължи без абонамент' : 'Не сега';
    skip.href = target || '#';
    if (isExternal()) { skip.target = '_blank'; skip.rel = 'noopener'; } else skip.removeAttribute('target');
    setMsg(form, '');
    dialog.showModal();
  });

  skip.addEventListener('click', (ev) => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch {}
    if (!target) ev.preventDefault();
    dialog.close();
  });
  dialog.querySelector('[data-close]')?.addEventListener('click', () => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch {}
    dialog.close();
  });
  dialog.addEventListener('click', (ev) => { if (ev.target === dialog) dialog.close(); });

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    submitBtn.setAttribute('disabled', '');
    const r = await subscribe(form);
    submitBtn.removeAttribute('disabled');
    setMsg(form, r.message);
    if (r.ok) setTimeout(() => {
      dialog.close();
      // Билетите в нов таб. Ако браузърът го спре, отваряме ги в същия.
      if (target && !isExternal()) location.href = target;
      else if (target) {
        const w = window.open(target, '_blank');
        if (w) w.opener = null; else location.href = target;
      }
    }, 1600);
  });
}
