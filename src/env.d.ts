/// <reference types="vite/client" />
declare const __OFFLINE__: boolean;

interface ImportMetaEnv {
  readonly VITE_NEON_AUTH_URL?: string;
  readonly VITE_NEON_REALTIME_URL?: string;
  readonly VITE_NEON_FUNCTION_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
