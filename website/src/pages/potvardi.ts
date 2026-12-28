import type { APIRoute } from 'astro';
import { handleNewsletterLink } from '../lib/newsletter-link';

export const prerender = false;

/** Потвърждаване на бюлетина от линка в имейла: /potvardi?t=ТОКЕН */
export const GET: APIRoute = (context) => handleNewsletterLink(context, 'confirm');
