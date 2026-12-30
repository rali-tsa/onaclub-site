import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '../../keystatic.config';

export const reader = createReader(process.cwd(), keystaticConfig);

export const CATEGORY_LABELS: Record<string, string> = {
  parti: 'Парти',
  branch: 'Брънч',
  'knizhen-klub': 'Книжен клуб',
  rabotilnitsa: 'Работилница',
  sreshta: 'Среща',
  drugo: 'Друго',
};

const MONTHS = ['януари', 'февруари', 'март', 'април', 'май', 'юни', 'юли', 'август', 'септември', 'октомври', 'ноември', 'декември'];
const MONTHS_SHORT = ['ЯНУ', 'ФЕВ', 'МАР', 'АПР', 'МАЙ', 'ЮНИ', 'ЮЛИ', 'АВГ', 'СЕП', 'ОКТ', 'НОЕ', 'ДЕК'];
const WEEKDAYS = ['Неделя', 'Понеделник', 'Вторник', 'Сряда', 'Четвъртък', 'Петък', 'Събота'];

/** Днешна дата във Варна като 'YYYY-MM-DD'. */
export function todaySofia(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Sofia' }).format(new Date());
}

function parts(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return { y, m, d, wd };
}
export const fmt = {
  day: (iso: string) => String(parts(iso).d),
  monShort: (iso: string) => MONTHS_SHORT[parts(iso).m - 1],
  month: (iso: string) => MONTHS[parts(iso).m - 1],
  monthYear: (iso: string) => { const p = parts(iso); return `${MONTHS[p.m - 1]} ${p.y}`; },
  weekday: (iso: string) => WEEKDAYS[parts(iso).wd],
  long: (iso: string) => { const p = parts(iso); return `${WEEKDAYS[p.wd]}, ${p.d} ${MONTHS[p.m - 1]} ${p.y}`; },
  longNoYear: (iso: string) => { const p = parts(iso); return `${WEEKDAYS[p.wd]}, ${p.d} ${MONTHS[p.m - 1]}`; },
};

/** Сезон: септември–август, напр. 2026/27 */
export function seasonLabel(iso = todaySofia()) {
  const { y, m } = parts(iso);
  const start = m >= 9 ? y : y - 1;
  return `${start}/${String((start + 1) % 100).padStart(2, '0')}`;
}

const toUTC = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};
export function daysUntil(iso: string, from = todaySofia()) {
  return Math.round((toUTC(iso) - toUTC(from)) / 86400000);
}

export type EventItem = Awaited<ReturnType<typeof getEvents>>[number];

/** Само потвърдените събития. Всички страници, фийдове и календари минават оттук, затова скритите не се виждат никъде. */
export async function getEvents() {
  const all = await reader.collections.events.all();
  return all
    .filter(({ entry }) => entry.confirmed)
    .map(({ slug, entry }) => ({
      slug,
      ...entry,
      date: entry.date ?? '2100-01-01',
      categoryLabel: CATEGORY_LABELS[entry.category] ?? '',
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function getUpcoming() {
  const today = todaySofia();
  return (await getEvents()).filter((e) => e.date >= today);
}
export async function getPast() {
  const today = todaySofia();
  return (await getEvents()).filter((e) => e.date < today).reverse();
}

export function nextFeatured(upcoming: EventItem[]) {
  return upcoming.find((e) => e.featured) ?? upcoming[0];
}

export function eventTimeLabel(e: EventItem) {
  if (e.dateToBeConfirmed) return 'Датата предстои';
  if (!e.startTime) return 'Часът предстои';
  return e.secondStartTime ? `${e.startTime} и ${e.secondStartTime}` : e.startTime;
}

export function ctaFor(e: EventItem): { label: string; kind: 'ticket' | 'free' | 'remind' } {
  if (e.ticketsSoon || (!e.ticketUrl && !e.free)) return { label: 'Напомни ми', kind: 'remind' };
  // Собствен текст на бутона: води право към линка, без прозореца за билети.
  if (e.ctaLabel && e.ticketUrl) return { label: e.ctaLabel, kind: 'free' };
  if (e.free) return { label: 'Запиши се', kind: 'free' };
  return { label: 'Купи билет', kind: 'ticket' };
}

/** Албум без снимки не се показва никъде в сайта, докато не му качат поне една. */
export async function getAlbums() {
  const all = await reader.collections.albums.all();
  return all
    .filter(({ entry }) => entry.photos.some((p) => p.image))
    .map(({ slug, entry }) => ({ slug, ...entry, date: entry.date ?? '1970-01-01' }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export async function getSite() {
  return (await reader.singletons.site.read())!;
}

export async function getPet() {
  return await reader.singletons.pet.read();
}
