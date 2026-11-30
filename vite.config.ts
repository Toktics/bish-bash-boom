import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { netlibPageLifecycle } from './scripts/netlib-lifecycle.mjs';

export default defineConfig({
  base: './',
  plugins: [{
    name: 'netlib-pagehide',
    enforce: 'pre',
    transform(source, id) {
      if (id.split('?')[0].replaceAll('\\', '/').endsWith('/node_modules/@poki/netlib/dist/netlib.js')) {
        return { code: netlibPageLifecycle(source), map: null };
      }
    },
  }],
  optimizeDeps: { esbuildOptions: { plugins: [{
    name: 'netlib-pagehide',
    setup(build) {
      build.onLoad({ filter: /@poki[/\\]netlib[/\\]dist[/\\]netlib\.js$/ }, args => ({
        contents: netlibPageLifecycle(readFileSync(args.path, 'utf8')), loader: 'js',
      }));
    },
  }] } },
  build: {
    target: 'es2022',
    minify: 'esbuild',
  },
});
