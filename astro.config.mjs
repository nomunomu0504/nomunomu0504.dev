// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { satteri } from '@astrojs/markdown-satteri';
import { loadEnv } from 'vite';
import { figureImages } from './src/lib/markdown/figures';

const { SITE_URL } = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');

// https://astro.build/config
export default defineConfig({
  site: SITE_URL || 'https://nomunomu0504.dev',
  trailingSlash: 'always',
  // Astro 7 defaults to JSX whitespace rules; HTML-aware compression is safer for prose-heavy templates.
  compressHTML: true,
  i18n: {
    defaultLocale: 'ja',
    locales: ['ja', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    mdx(),
    sitemap({
      i18n: {
        defaultLocale: 'ja',
        locales: {
          ja: 'ja-JP',
          en: 'en-US',
        },
      },
    }),
  ],
  markdown: {
    // Astro 7's default processor, extended so a standalone image becomes a <figure> with a caption.
    processor: satteri({ hastPlugins: [figureImages()] }),
    // Code blocks always sit on the dark ground (see global.css), so a single dark theme is enough.
    shikiConfig: {
      theme: 'github-dark',
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
