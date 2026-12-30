/**
 * ONA Club – бюлетин в Google Sheets, по желание с двойно потвърждение (double opt-in)
 *
 * Как се слага (веднъж):
 * 1. Създай нов Google Sheet „ONA Club – абонати“.
 * 2. Extensions → Apps Script. Изтрий примерния код и постави този файл.
 * 3. Project Settings → Script properties → добави:
 *      SECRET     = дълга случайна парола (същата като APPS_SCRIPT_SECRET в Netlify)
 *      SITE_URL   = https://onaclub.bg
 *      DOUBLE_OPT_IN = on   → праща имейл за потвърждение. Без това свойство (или с друга стойност)
 *                             записаните влизат направо в списъка със статус „записан“, без имейл.
 * 4. Deploy → New deployment → Web app
 *      Execute as: Me   |   Who has access: Anyone
 *    Копирай URL-а на web app-а (завършва на /exec) → това е APPS_SCRIPT_URL в Netlify.
 * 5. Triggers (часовникът вляво) → Add trigger → cleanupUnconfirmed, Time-driven, Day timer.
 */

const SHEET = 'Абонати';
const HEADERS = ['Дата', 'Имейл', 'Статус', 'Източник', 'Страница', 'Текст на съгласието', 'Потвърден на', 'Отписан на', 'Токен'];

function sheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sh;
}
function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
/** Адресът за линковете в имейлите: само нашите два сайта, иначе SITE_URL. */
const ALLOWED_SITES = ['https://onaclub.bg', 'https://chernova--onaclub-site.netlify.app'];
function doubleOptIn_() { return String(prop_('DOUBLE_OPT_IN') || '').trim().toLowerCase() === 'on'; }
function siteUrl_() { return (prop_('SITE_URL') || 'https://onaclub.bg').replace(/\/+$/, ''); }
function baseUrl_(site) { return ALLOWED_SITES.indexOf(site) >= 0 ? site : siteUrl_(); }

function findRow_(col, value) {
  const sh = sheet_();
  const data = sh.getDataRange().getValues();
  for (let i = data.length - 1; i >= 1; i--) if (String(data[i][col]).toLowerCase() === String(value).toLowerCase()) return i + 1;
  return -1;
}

/** Записване от сайта, а с action = confirm / unsub – потвърждаване и отписване (/potvardi и /otpishi) */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    if (body.secret !== prop_('SECRET')) return json_({ ok: false, error: 'forbidden' });
    if (body.action) return json_(setStatus_(body.action, body.token) ? { ok: true } : { ok: false, error: 'unknown_token' });

    const email = String(body.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json_({ ok: false, error: 'email' });

    const sh = sheet_();
    const existing = findRow_(1, email);
    const status = existing > 0 ? sh.getRange(existing, 3).getValue() : '';
    const oldToken = existing > 0 ? sh.getRange(existing, 9).getValue() : '';
    const confirm = doubleOptIn_();
    if (status === 'потвърден' || (status === 'записан' && !confirm)) return json_({ ok: true, already: true, confirm: confirm });

    // Вече е в списъка без потвърждение: редът остава, само пращаме имейла.
    if (status === 'записан' && oldToken) {
      sendConfirm_(email, oldToken, baseUrl_(body.site));
      return json_({ ok: true, confirm: true });
    }

    // Без потвърждение пазим стария токен, за да работят линковете в вече изпратени имейли.
    const token = (!confirm && oldToken) || Utilities.getUuid();
    const values = [new Date(), email, confirm ? 'чака потвърждение' : 'записан', body.source || '', body.page || '', body.consentText || '', '', '', token];
    if (existing > 0) sh.getRange(existing, 1, 1, HEADERS.length).setValues([values]);
    else sh.appendRow(values);
    if (confirm) sendConfirm_(email, token, baseUrl_(body.site));
    return json_({ ok: true, confirm: confirm });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  } finally {
    lock.releaseLock();
  }
}

/** Сменя статуса по токен. Връща false, ако действието или токенът са непознати. */
function setStatus_(action, token) {
  if (!token || (action !== 'confirm' && action !== 'unsub')) return false;
  const row = findRow_(8, token);
  if (row < 0) return false;
  const sh = sheet_();
  sh.getRange(row, 3).setValue(action === 'confirm' ? 'потвърден' : 'отписан');
  sh.getRange(row, action === 'confirm' ? 7 : 8).setValue(new Date());
  return true;
}

/** Линковете от по-старите имейли: ?a=confirm&t=... или ?a=unsub&t=... */
function doGet(e) {
  const site = siteUrl_();
  const a = e.parameter.a;
  let target = site;
  if (setStatus_(a, e.parameter.t)) target = site + (a === 'confirm' ? '/blagodarim?confirmed=1' : '/otpisvane');
  return HtmlService.createHtmlOutput(
    '<meta charset="utf-8"><div style="font-family:Arial,sans-serif;text-align:center;padding:48px 24px">' +
    '<p style="font-size:16px;margin:0 0 24px">Пренасочваме те… Ако не стане, натисни бутона.</p>' +
    '<a href="' + target + '" target="_top" style="background:#A21216;color:#fff;text-decoration:none;font-weight:bold;padding:14px 28px;border-radius:999px;display:inline-block">Към ONA Club</a></div>' +
    '<script>try{window.top.location.href=' + JSON.stringify(target) + ';}catch(e){}</script>'
  ).setTitle('ONA Club');
}

function sendConfirm_(email, token, base) {
  const confirmUrl = base + '/potvardi?t=' + encodeURIComponent(token);
  const unsubUrl = base + '/otpishi?t=' + encodeURIComponent(token);
  const html =
    '<div style="font-family:Arial,sans-serif;background:#FBF0E3;padding:32px;color:#A21216">' +
    '<div style="max-width:520px;margin:0 auto;background:#fff;border-radius:20px;padding:32px">' +
    '<h1 style="font-size:26px;margin:0 0 12px">Още едно кликване и си вътре</h1>' +
    '<p style="font-size:16px;line-height:1.6">Натисни бутона, за да потвърдиш абонамента си за бюлетина на ONA Club. Така ще научаваш първа за новите събития, ранните билети и малките изненади.</p>' +
    '<p style="text-align:center;margin:28px 0"><a href="' + confirmUrl + '" style="background:#A21216;color:#fff;text-decoration:none;font-weight:bold;padding:14px 28px;border-radius:999px;display:inline-block">Потвърждавам</a></p>' +
    '<p style="font-size:13px;color:#A8302F">Ако не си се записвала ти, просто игнорирай този имейл.</p>' +
    '</div><p style="text-align:center;font-size:12px;margin-top:16px">Изпраща ONA Club · onaclub.bg · hello@onaclub.bg</p>' +
    '<p style="text-align:center;font-size:12px;margin-top:8px"><a href="' + unsubUrl + '" style="color:#A8302F">Отпиши ме</a></p></div>';
  const text = [
    'Още едно кликване и си вътре',
    '',
    'Отвори линка, за да потвърдиш абонамента си за бюлетина на ONA Club. Така ще научаваш първа за новите събития, ранните билети и малките изненади.',
    '',
    'Потвърждавам: ' + confirmUrl,
    '',
    'Ако не си се записвала ти, просто игнорирай този имейл.',
    '',
    'Изпраща ONA Club · onaclub.bg · hello@onaclub.bg',
    'Отпиши ме: ' + unsubUrl,
  ].join('\n');
  MailApp.sendEmail({
    to: email,
    subject: 'Потвърди абонамента си за ONA Club',
    body: text,
    htmlBody: html,
    name: 'ONA Club',
  });
}

/** Изтрива непотвърдени записвания, по-стари от 30 дни (GDPR). Пусни като дневен trigger. */
function cleanupUnconfirmed() {
  const sh = sheet_();
  const data = sh.getDataRange().getValues();
  const limit = Date.now() - 30 * 86400000;
  for (let i = data.length - 1; i >= 1; i--) {
    if (data[i][2] === 'чака потвърждение' && new Date(data[i][0]).getTime() < limit) sh.deleteRow(i + 1);
  }
}
