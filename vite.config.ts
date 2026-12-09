import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Transforme la page d'accueil en variante « école » (même app, rubrique BUT en plus). */
function toSchool(html: string): string {
  return html
    .replace('<html lang="fr">', '<html lang="fr" data-variant="school">')
    .replace(
      '<meta name="theme-color"',
      '<meta name="robots" content="noindex" />\n    <meta name="theme-color"',
    );
}

/**
 * Sert /veillard/ : une copie de la page d'accueil, générée depuis index.html (une seule
 * source à maintenir), en développement comme au build. Non indexée par les moteurs.
 */
function schoolPage(): Plugin {
  const route = /^\/veillard\/?(\?.*)?$/;
  return {
    name: 'school-page',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || !route.test(req.url)) return next();
        if (!req.url.startsWith('/veillard/')) {
          res.writeHead(301, { Location: req.url.replace('/veillard', '/veillard/') });
          res.end();
          return;
        }
        const source = readFileSync(new URL('index.html', import.meta.url), 'utf8');
        server
          .transformIndexHtml(req.url, toSchool(source))
          .then((html) => {
            res.setHeader('Content-Type', 'text/html');
            res.end(html);
          })
          .catch(next);
      });
    },
    // Après le plugin HTML de Vite, qui émet index.html dans cette même phase.
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const page = bundle['index.html'];
        if (page?.type !== 'asset' || typeof page.source !== 'string') return;
        this.emitFile({
          type: 'asset',
          fileName: 'veillard/index.html',
          source: toSchool(page.source),
        });
      },
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [react(), schoolPage()],
  build: {
    target: 'es2020',
    // Le chunk 3D (three + R3F) est chargé en différé : on accepte sa taille.
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('index.html', import.meta.url)),
        dossier: fileURLToPath(new URL('dossier/index.html', import.meta.url)),
      },
    },
  },
});
