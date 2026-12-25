import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkDirective from 'remark-directive';
import remarkIslami from './plugins/remark-islami.mjs';

// GitHub Pages ünvanı: https://islamicresearcher.github.io/Islami-bilik/
// `base` repo adının dəqiq yazılışı ilə eyni olmalıdır.
const base = '/Islami-bilik';

export default defineConfig({
  site: 'https://islamicresearcher.github.io',
  base,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap({ filter: (page) => !/\/(oflayn|refim|404)\//.test(page) })],
  markdown: {
    remarkPlugins: [remarkDirective, [remarkIslami, { base }]],
  },
});
