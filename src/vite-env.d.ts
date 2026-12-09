/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly APP_URL: string;
  /** '1' serves the Geografiya course from package C (8 modules, 32 lessons). Local builds only. */
  readonly VITE_GEOGRAFIYA_PACKAGE_C?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
