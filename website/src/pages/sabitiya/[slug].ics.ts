import type { APIRoute } from 'astro';
import { getEvents } from '../../lib/content';
import { calendar } from '../../lib/ics';

export async function getStaticPaths() {
  return (await getEvents()).map((e) => ({ params: { slug: e.slug } }));
}
export const GET: APIRoute = async ({ params, site }) => {
  const e = (await getEvents()).find((x) => x.slug === params.slug)!;
  return new Response(calendar([e], String(site).replace(/\/$/, ''), e.title), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
};
