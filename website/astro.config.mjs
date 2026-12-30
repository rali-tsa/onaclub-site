// @ts-check
import { defineConfig } from 'astro/config';
import netlify from '@astrojs/netlify';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import keystatic from '@keystatic/astro';

// Local `npm run dev`: skip Netlify's local emulation. It reads the root
// netlify.toml (base = "website") relative to this folder, looks for
// website/website and crashes. Netlify itself builds normally.
if (process.argv.includes('dev')) process.env.NETLIFY_DEV ??= '1';

export default defineConfig({
  site: 'https://onaclub.bg',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  adapter: netlify({ devFeatures: { images: false } }),
  integrations: [
    react(),
    keystatic(),
    sitemap({
      filter: (page) =>
        !/\/(blagodarim|izprateno|otpisvane|potvardi|otpishi|keystatic)/.test(page),
    }),
  ],
});
