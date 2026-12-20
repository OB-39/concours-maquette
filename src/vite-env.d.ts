/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CONCOURS_ONLY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
