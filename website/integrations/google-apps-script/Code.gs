/**
 * ONA Club – бюлетин в Google Sheets с двойно потвърждение (double opt-in)
 *
 * Как се слага (веднъж):
 * 1. Създай нов Google Sheet „ONA Club – абонати“.
 * 2. Extensions → Apps Script. Изтрий примерния код и постави този файл.
 * 3. Project Settings → Script properties → добави:
 *      SECRET     = дълга случайна парола (същата като APPS_SCRIPT_SECRET в Netlify)
 *      SITE_URL   = https://onaclub.bg
 * 4. Deploy → New deployment → Web app
 *      Execute as: Me   |   Who has access: Anyone
 *    Копирай URL-а на web app-а (завършва на /exec) → това е APPS_SCRIPT_URL в Netlify.
 *    Добави същия URL и тук, в Script properties, като WEB_APP_URL (за линковете в имейлите).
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
/** Адресът на web app-а без Workspace частта (/a/домейн/), която може да иска вход в Google. */
function webAppUrl_() {
  return (prop_('WEB_APP_URL') || ScriptApp.getService().getUrl())
    .replace(/\/a\/(macros\/[^/]+|[^/]+\/macros)\//, '/macros/');
}

function findRow_(col, value) {
  const sh = sheet_();
  const data = sh.getDataRange().getValues();
  for (let i = data.length - 1; i >= 1; i--) if (String(data[i][col]).toLowerCase() === String(value).toLowerCase()) return i + 1;
  return -1;
}

/** Записване от сайта */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    if (body.secret !== prop_('SECRET')) return json_({ ok: false, error: 'forbidden' });
    const email = String(body.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json_({ ok: false, error: 'email' });

    const sh = sheet_();
    const existing = findRow_(1, email);
    if (existing > 0 && sh.getRange(existing, 3).getValue() === 'потвърден') return json_({ ok: true, already: true });

    const token = Utilities.getUuid();
    const now = new Date();
    if (existing > 0) {
      sh.getRange(existing, 1, 1, HEADERS.length).setValues([[now, email, 'чака потвърждение', body.source || '', body.page || '', body.consentText || '', '', '', token]]);
    } else {
      sh.appendRow([now, email, 'чака потвърждение', body.source || '', body.page || '', body.consentText || '', '', '', token]);
    }
    sendConfirm_(email, token);
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  } finally {
    lock.releaseLock();
  }
}

/** Линкове от имейлите: ?a=confirm&t=... или ?a=unsub&t=... */
function doGet(e) {
  const site = prop_('SITE_URL') || 'https://onaclub.bg';
  const a = e.parameter.a;
  const t = e.parameter.t;
  let target = site;
  if (t) {
    const row = findRow_(8, t);
    if (row > 0) {
      const sh = sheet_();
      if (a === 'confirm') {
        sh.getRange(row, 3).setValue('потвърден');
        sh.getRange(row, 7).setValue(new Date());
        target = site + '/blagodarim?confirmed=1';
      } else if (a === 'unsub') {
        sh.getRange(row, 3).setValue('отписан');
        sh.getRange(row, 8).setValue(new Date());
        target = site + '/otpisvane';
      }
    }
  }
  return HtmlService.createHtmlOutput(
    '<meta charset="utf-8"><div style="font-family:Arial,sans-serif;text-align:center;padding:48px 24px">' +
    '<p style="font-size:16px;margin:0 0 24px">Пренасочваме те… Ако не стане, натисни бутона.</p>' +
    '<a href="' + target + '" target="_top" style="background:#A21216;color:#fff;text-decoration:none;font-weight:bold;padding:14px 28px;border-radius:999px;display:inline-block">Към ONA Club</a></div>' +
    '<script>try{window.top.location.href=' + JSON.stringify(target) + ';}catch(e){}</script>'
  ).setTitle('ONA Club');
}

function sendConfirm_(email, token) {
  const confirmUrl = webAppUrl_() + '?a=confirm&t=' + encodeURIComponent(token);
  const unsubUrl = webAppUrl_() + '?a=unsub&t=' + encodeURIComponent(token);
  const html =
    '<div style="font-family:Arial,sans-serif;background:#FBF0E3;padding:32px;color:#A21216">' +
    '<div style="max-width:520px;margin:0 auto;background:#fff;border-radius:20px;padding:32px">' +
    '<h1 style="font-size:26px;margin:0 0 12px">Още едно кликване и си вътре</h1>' +
    '<p style="font-size:16px;line-height:1.6">Натисни бутона, за да потвърдиш абонамента си за бюлетина на ONA Club. Така ще научаваш първа за новите събития, ранните билети и малките изненади.</p>' +
    '<p style="text-align:center;margin:28px 0"><a href="' + confirmUrl + '" style="background:#A21216;color:#fff;text-decoration:none;font-weight:bold;padding:14px 28px;border-radius:999px;display:inline-block">Потвърждавам</a></p>' +
    '<p style="font-size:13px;color:#A8302F">Ако не си се записвала ти, просто игнорирай този имейл.</p>' +
    '</div><p style="text-align:center;font-size:12px;margin-top:16px"><a href="' + unsubUrl + '" style="color:#A8302F">Отпиши ме</a></p></div>';
  MailApp.sendEmail({
    to: email,
    subject: 'Потвърди абонамента си за ONA Club',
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
