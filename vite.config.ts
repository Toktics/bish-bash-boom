import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { netlibPageLifecycle } from './scripts/netlib-lifecycle.mjs';

export default defineConfig(({ mode }) => {
  const sdkScript =
    mode === 'poki'
      ? 'https://game-cdn.poki.com/scripts/v2/poki-sdk.js'
      : mode === 'crazygames'
        ? 'https://sdk.crazygames.com/crazygames-sdk-v3.js'
        : null;

  return {
    base: './',
    resolve: {
      alias:
        mode === 'crazygames'
          ? { '@poki/netlib': fileURLToPath(new URL('./src/game/netlib-disabled.ts', import.meta.url)) }
          : {},
    },
    plugins: [
      {
        name: 'netlib-pagehide',
        enforce: 'pre',
        transform(source, id) {
          if (id.split('?')[0].replaceAll('\\', '/').endsWith('/node_modules/@poki/netlib/dist/netlib.js')) {
            return { code: netlibPageLifecycle(source), map: null };
          }
        },
      },
      {
        name: 'platform-sdk-head-tag',
        transformIndexHtml() {
          if (!sdkScript) return [];
          return [{ tag: 'script', attrs: { src: sdkScript }, injectTo: 'head-prepend' }];
        },
      },
    ],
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
  };
});
