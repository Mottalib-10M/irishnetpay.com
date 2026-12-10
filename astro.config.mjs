import { defineConfig } from 'astro/config';
import trustKit, { datesParPage } from './src/integrations/trust-kit.mjs';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  trailingSlash: 'always',  site: 'https://irishnetpay.com',
  integrations: [
    trustKit({ lang: 'en', siteUrl: 'https://irishnetpay.com', siteName: 'IrishNetPay.com', founded: '2026-06-27', about: '/about/', method: '/methodology/' }), react(),
    // /embed/ : page d'iframe en noindex, hors sitemap
    // lastmod = date du dernier commit de la page, posée par trust-kit (qui passe avant) ; jamais une date unique
    sitemap({ filter: (page) => !new URL(page).pathname.startsWith('/embed/'),
      serialize: (item) => { const d = datesParPage.get(new URL(item.url).pathname); if (d) item.lastmod = d; return item; } })],
  vite: { plugins: [tailwindcss()] },
});
