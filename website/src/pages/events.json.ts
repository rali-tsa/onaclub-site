import type { APIRoute } from 'astro';
import { getUpcoming } from '../lib/content';

/** Машинно четим списък на предстоящите събития (за имейл платформи, Apps Script и др.). */
export const GET: APIRoute = async ({ site }) => {
  const base = String(site).replace(/\/$/, '');
  const events = (await getUpcoming()).map((e) => ({
    slug: e.slug,
    title: e.title,
    date: e.date,
    dateToBeConfirmed: !!e.dateToBeConfirmed,
    startTime: e.startTime || null,
    secondStartTime: e.secondStartTime || null,
    venue: e.venue || null,
    category: e.categoryLabel,
    description: e.shortDescription || '',
    url: `${base}/sabitiya/${e.slug}`,
    ticketUrl: e.ticketUrl || null,
    free: !!e.free,
    image: e.cover ? `${base}${e.cover}` : null,
  }));
  return new Response(JSON.stringify({ updated: new Date().toISOString(), events }, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
