import type { APIRoute } from 'astro';
import { handleNewsletterLink } from '../lib/newsletter-link';

export const prerender = false;

/** Отписване на бюлетина от линка в имейла: /otpishi?t=ТОКЕН */
export const GET: APIRoute = (context) => handleNewsletterLink(context, 'unsub');
