import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://mods.seeruk.dev',
  integrations: [
    starlight({
      title: "Seer's Mods",
      description: "Documentation and downloads for Seer's Minecraft mods and Scry.",
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/seeruk/bundle',
        },
      ],
      customCss: ['./src/styles/custom.css'],
      sidebar: [
        { label: 'Overview', slug: 'index' },
        { label: 'Releases', slug: 'releases' },
      ],
    }),
  ],
});
