interface ImportMetaEnv {
  /** URL de la API del intérprete; por defecto http://localhost:8080. */
  readonly PUBLIC_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
