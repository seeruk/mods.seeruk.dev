import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://mods.seeruk.dev',
  integrations: [react(), mdx(), sitemap()],
  vite: {
    resolve: {
      dedupe: ['react', 'react-dom'],
    },
  },
});
