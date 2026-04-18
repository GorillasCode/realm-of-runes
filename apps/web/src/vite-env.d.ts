/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Empty string = same-origin `/api` (Docker nginx). Undefined = dev default in `api.ts`. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
