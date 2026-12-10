/**
 * Пуска нов билд на сайта всяка сутрин в 05:00 българско време,
 * за да се преместят миналите събития и да се обнови всичко автоматично.
 * Нужна променлива: BUILD_HOOK_URL (Netlify → Site configuration → Build hooks).
 */
import type { Config } from '@netlify/functions';

export default async () => {
  const hook = process.env.BUILD_HOOK_URL;
  if (!hook) {
    console.log('BUILD_HOOK_URL не е зададен – пропускам.');
    return new Response('skipped');
  }
  const res = await fetch(hook, { method: 'POST' });
  console.log('Rebuild triggered:', res.status);
  return new Response('ok');
};

export const config: Config = { schedule: '0 3 * * *' };
