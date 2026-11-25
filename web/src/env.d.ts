interface ImportMetaEnv {
  /** URL de la API del intérprete; por defecto http://localhost:8080. */
  readonly PUBLIC_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** Programas Junior importados como texto (`import codigo from "./x.jr?raw"`). */
declare module "*.jr?raw" {
  const contenido: string;
  export default contenido;
}
