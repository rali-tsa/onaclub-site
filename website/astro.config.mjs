// @ts-check
import { defineConfig } from 'astro/config';
import netlify from '@astrojs/netlify';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import keystatic from '@keystatic/astro';

export default defineConfig({
  site: 'https://onaclub.bg',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  adapter: netlify(),
  integrations: [
    react(),
    keystatic(),
    sitemap({
      filter: (page) =>
        !/\/(blagodarim|otpisvane|keystatic)/.test(page),
    }),
  ],
});
