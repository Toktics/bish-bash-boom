/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PLATFORM?: string;
  readonly VITE_MULTIPLAYER_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
