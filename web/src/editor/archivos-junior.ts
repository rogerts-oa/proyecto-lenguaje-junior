export const CLAVE_EJEMPLO = "junior-ejemplo-para-editor";

/** Lee únicamente archivos Junior en UTF-8 y evita cargar archivos excesivos. */
export async function leerArchivoJunior(archivo: File): Promise<string> {
  if (!/\.jr$/i.test(archivo.name)) throw new Error("Selecciona un archivo con extensión .jr.");
  if (archivo.size > 100 * 1024) throw new Error("El archivo supera el límite de 100 KB.");
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(await archivo.arrayBuffer());
  } catch {
    throw new Error("No se pudo leer el archivo como texto UTF-8.");
  }
}

export function descargarArchivoJunior(codigo: string): void {
  const url = URL.createObjectURL(new Blob([codigo], { type: "text/plain;charset=utf-8" }));
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = "programa.jr";
  enlace.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
