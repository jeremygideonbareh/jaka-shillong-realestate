import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readFileSync, rmSync } from 'node:fs';

// Inlines the files named in <!-- inline:x.css --> comments, and on pages with a loader moves the main
// stylesheets below it (to <!-- styles -->) so the loader can paint while they download.
const firstPaint = () => ({
  name: 'first-paint',
  closeBundle() { rmSync(resolve(__dirname, 'dist/assets/raw'), { recursive: true, force: true }); }, // source renders, not for the site
  transformIndexHtml: {
    order: 'post',
    handler(html) {
      html = html.replace(/<!-- inline:([\w.-]+) -->/g, (_, f) =>
        `<style>${readFileSync(resolve(__dirname, 'src/styles', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '')}</style>`);
      if (html.includes('<!-- styles -->')) {
        const links = [];
        html = html.replace(/[ \t]*<link rel="stylesheet"[^>]*>\n?/g, (l) => (links.push(l.trim()), ''));
        html = html.replace('<!-- styles -->', () => links.join('\n    '));
      }
      return html;
    }
  }
});

export default defineConfig({
  base: './',
  plugins: [firstPaint()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        properties: resolve(__dirname, 'properties.html'),
        contact: resolve(__dirname, 'contact.html')
      }
    }
  }
});
