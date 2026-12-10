import type { APIRoute } from 'astro';
import { getUpcoming } from '../lib/content';
import { calendar } from '../lib/ics';

export const GET: APIRoute = async ({ site }) => {
  const body = calendar(await getUpcoming(), String(site).replace(/\/$/, ''));
  return new Response(body, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};
