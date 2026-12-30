import type { APIContext } from 'astro';

/**
 * Линковете „Потвърждавам“ и „Отпиши ме“ от имейла водят тук (/potvardi и /otpishi).
 * Сайтът предава токена на Google Apps Script, който сменя статуса в таблицата.
 */
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function handleNewsletterLink({ url: pageUrl }: APIContext, action: 'confirm' | 'unsub'): Promise<Response> {
  const token = (pageUrl.searchParams.get('t') ?? '').trim();
  if (!UUID_RE.test(token)) return go('/');

  const url = process.env.APPS_SCRIPT_URL;
  const secret = process.env.APPS_SCRIPT_SECRET;
  if (!url || !secret) {
    console.error('APPS_SCRIPT_URL / APPS_SCRIPT_SECRET липсват');
    return errorPage();
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, action, token }),
      redirect: 'follow',
    });
    const out = await res.json().catch(() => ({}));
    if (res.ok && out.ok) return go(action === 'confirm' ? '/blagodarim?confirmed=1' : '/otpisvane');
    if (res.ok && out.error === 'unknown_token') return go('/');
    console.error('newsletter link failed', action, res.status, out.error ?? '');
  } catch (err) {
    console.error('newsletter link failed', action, err instanceof Error ? err.name : '');
  }
  return errorPage();
}

function go(location: string) {
  return new Response(null, { status: 303, headers: { Location: location, 'Cache-Control': 'no-store' } });
}

function errorPage() {
  const html = `<!doctype html>
<html lang="bg"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Нещо се обърка | ONA Club</title></head>
<body style="margin:0;background:#fbf0e3;color:#a21216;font-family:Inter,Arial,sans-serif">
<main style="max-width:520px;margin:80px auto;padding:40px 28px;background:#fff;border-radius:28px;text-align:center">
<h1 style="font-size:28px;margin:0 0 12px">Нещо се обърка</h1>
<p style="font-size:16px;line-height:1.6;margin:0 0 24px">Не успяхме да запазим избора ти. Опитай пак след малко, като натиснеш линка в имейла още веднъж. Ако пак не стане, пиши ни на <a href="mailto:hello@onaclub.bg" style="color:#a21216">hello@onaclub.bg</a>.</p>
<a href="/" style="display:inline-block;background:#a21216;color:#fff;text-decoration:none;font-weight:bold;padding:14px 28px;border-radius:999px">Към ONA Club</a>
</main></body></html>`;
  return new Response(html, { status: 502, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}
