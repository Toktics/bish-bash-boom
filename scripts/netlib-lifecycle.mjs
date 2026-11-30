// Netlib 0.0.21 registers unload, which current Chrome can disallow. Use the
// matching pagehide lifecycle for both registration and cleanup at build time.
export function netlibPageLifecycle(source) {
  return source.replace(/window\.(add|remove)EventListener\('unload', this\.unloadListener\)/g,
    "window.$1EventListener('pagehide', this.unloadListener)");
}
