import type { EventItem } from './content';

const esc = (s = '') => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const fold = (line: string) => {
  // RFC 5545: редове до 75 байта
  const out: string[] = [];
  let cur = '';
  for (const ch of line) {
    if (new TextEncoder().encode(cur + ch).length > 74) { out.push(cur); cur = ' ' + ch; } else cur += ch;
  }
  out.push(cur);
  return out.join('\r\n');
};
const ymd = (iso: string) => iso.replace(/-/g, '');
const nextDay = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
};

export function eventToVevent(e: EventItem, site: string) {
  const url = `${site}/sabitiya/${e.slug}`;
  const lines = [
    'BEGIN:VEVENT',
    `UID:${e.slug}@onaclub.bg`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
  ];
  // При две групи не знаем коя е избрана: записваме целия ден, а часовете са в описанието.
  if (!e.secondStartTime && e.startTime && /^\d{1,2}:\d{2}$/.test(e.startTime)) {
    const [h, mi] = e.startTime.split(':').map((v) => v.padStart(2, '0'));
    lines.push(`DTSTART;TZID=Europe/Sofia:${ymd(e.date)}T${h}${mi}00`);
    if (e.endTime && /^\d{1,2}:\d{2}$/.test(e.endTime)) {
      const [eh, em] = e.endTime.split(':').map((v) => v.padStart(2, '0'));
      const endDate = Number(eh) < Number(h) ? nextDay(e.date) : e.date;
      lines.push(`DTEND;TZID=Europe/Sofia:${ymd(endDate)}T${eh}${em}00`);
    } else {
      lines.push(`DURATION:PT3H`);
    }
  } else {
    lines.push(`DTSTART;VALUE=DATE:${ymd(e.date)}`, `DTEND;VALUE=DATE:${ymd(nextDay(e.date))}`);
  }
  lines.push(
    `SUMMARY:${esc(e.title)} – ONA Club`,
    `DESCRIPTION:${esc(`${e.startTime && e.secondStartTime ? `Начало: ${e.startTime} и ${e.secondStartTime}\n` : ''}${e.shortDescription ?? ''}\n\n${url}`)}`,
    `LOCATION:${esc(e.venue || 'Варна')}`,
    `URL:${url}`,
    'END:VEVENT'
  );
  return lines.map(fold).join('\r\n');
}

export function calendar(events: EventItem[], site: string, name = 'ONA Club – събития') {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ONA Club//onaclub.bg//BG',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${esc(name)}`,
    'X-WR-TIMEZONE:Europe/Sofia',
    'REFRESH-INTERVAL;VALUE=DURATION:PT12H',
    ...events.filter((e) => !e.dateToBeConfirmed).map((e) => eventToVevent(e, site)),
    'END:VCALENDAR',
  ].join('\r\n');
}
