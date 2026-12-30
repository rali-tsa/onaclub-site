import type { APIRoute } from 'astro';

export const prerender = false;

/**
 * Приема записване за бюлетина и го праща към Google Apps Script,
 * който го пише в Google Sheets и, ако е включено, изпраща имейл за потвърждение (double opt-in).
 *
 * Нужни променливи в Netlify: APPS_SCRIPT_URL, APPS_SCRIPT_SECRET
 */
const CONSENT_TEXT = 'Съгласна съм да получавам бюлетина на ONA Club по имейл. Мога да се отпиша по всяко време.';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const POST: APIRoute = async ({ request }) => {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'bad_request' }, 400);
  }
  const email = String(body.email ?? '').trim().toLowerCase();
  // Защита от ботове: скрито поле и твърде бързо изпращане
  if (body.website || Number(body.elapsed ?? 0) < 1500) return json({ ok: true }); // тихо игнорираме
  if (!EMAIL_RE.test(email) || email.length > 200) return json({ ok: false, error: 'email' }, 400);
  if (body.consent !== true) return json({ ok: false, error: 'consent' }, 400);

  const url = process.env.APPS_SCRIPT_URL;
  const secret = process.env.APPS_SCRIPT_SECRET;
  if (!url || !secret) {
    console.error('APPS_SCRIPT_URL / APPS_SCRIPT_SECRET липсват');
    return json({ ok: false, error: 'not_configured' }, 500);
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret,
        email,
        source: String(body.source ?? '').slice(0, 40),
        page: String(body.page ?? '').slice(0, 200),
        consentText: CONSENT_TEXT,
        site: new URL(request.url).origin, // линковете в имейла водят към същия сайт
      }),
      redirect: 'follow',
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || !out.ok) throw new Error(JSON.stringify(out));
    // По-стара версия на скрипта не връща confirm: тогава имейл има
    return json({ ok: true, confirm: out.confirm !== false });
  } catch (err) {
    console.error('subscribe failed', err);
    return json({ ok: false, error: 'upstream' }, 502);
  }
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
}
