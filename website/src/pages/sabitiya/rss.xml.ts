import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getUpcoming, fmt, eventTimeLabel } from '../../lib/content';

/**
 * Фийд за автоматичния бюлетин, 1–2 пъти месечно (MailerLite / Brevo „RSS campaign“).
 * Съдържа само предстоящите събития; новите се появяват сами след всеки билд.
 */
export const GET: APIRoute = async ({ site }) => {
  const base = String(site).replace(/\/$/, '');
  const events = await getUpcoming();
  return rss({
    title: 'ONA Club – предстоящи събития',
    description: 'Тематични партита, брънчове и работилници за момичета във Варна.',
    site: base,
    customData: '<language>bg</language>',
    xmlns: { media: 'http://search.yahoo.com/mrss/' },
    items: events.map((e) => {
      const when = e.dateToBeConfirmed ? 'Датата предстои' : `${fmt.longNoYear(e.date)} · ${eventTimeLabel(e)}`;
      const img = e.cover ? `${base}${e.cover}` : '';
      return {
        title: e.title,
        link: `${base}/sabitiya/${e.slug}`,
        // pubDate = датата на добавяне не се пази, затова ползваме датата на събитието
        pubDate: new Date(`${e.date}T12:00:00+02:00`),
        description: `${when}${e.venue ? ` · ${e.venue}` : ''}. ${e.shortDescription ?? ''}`,
        content: `${img ? `<p><img src="${img}" alt="${e.title}" width="600" /></p>` : ''}<p><strong>${when}${e.venue ? ` · ${e.venue}` : ''}</strong></p><p>${e.shortDescription ?? ''}</p><p><a href="${base}/sabitiya/${e.slug}">Виж повече и билети →</a></p>`,
        customData: img ? `<media:content url="${img}" medium="image" />` : undefined,
        categories: [e.categoryLabel],
      };
    }),
  });
};
