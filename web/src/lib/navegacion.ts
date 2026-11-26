export interface Enlace {
  href: string;
  texto: string;
}

/** Secciones del sitio, en el orden en que aparecen en la navegación. */
export const ENLACES: ReadonlyArray<Enlace> = [
  { href: "/", texto: "Inicio" },
  { href: "/tutorial", texto: "Tutorial" },
  { href: "/editor", texto: "Editor" },
];

function sinDiagonalFinal(ruta: string): string {
  return ruta.length > 1 ? ruta.replace(/\/+$/, "") : ruta;
}

/**
 * Indica si el enlace `href` corresponde a la página que se está viendo.
 * Inicio solo se marca en la raíz; las demás secciones también en sus subpáginas.
 */
export function esPaginaActual(rutaActual: string, href: string): boolean {
  const ruta = sinDiagonalFinal(rutaActual);
  const destino = sinDiagonalFinal(href);
  if (destino === "/") {
    return ruta === "/";
  }
  return ruta === destino || ruta.startsWith(destino + "/");
}
