import ejemploFibonacci from "../ejemplos/fibonacci.jr?raw";
import { leerArchivoJunior, descargarArchivoJunior, CLAVE_EJEMPLO } from "./archivos-junior";
import { crearEditorJunior } from "./crear-editor";
import { controlesDeEjecucion } from "./ejecucion";
import { crearSesionDeEjecucion } from "./sesion-de-ejecucion";
import { teclaModificadora } from "./teclado";
import { crearVistaConsola } from "./vista-consola";

function elemento<T extends HTMLElement>(id: string): T {
  const encontrado = document.getElementById(id);
  if (!encontrado) throw new Error(`Falta el elemento #${id} en la página del editor`);
  return encontrado as T;
}

const botonEjecutar = elemento<HTMLButtonElement>("boton-ejecutar");
const etiquetaEjecutar = elemento<HTMLSpanElement>("etiqueta-ejecutar");
const botonEjemplo = elemento<HTMLButtonElement>("boton-ejemplo");
const botonImportar = elemento<HTMLButtonElement>("boton-importar");
const botonExportar = elemento<HTMLButtonElement>("boton-exportar");
const archivoJunior = elemento<HTMLInputElement>("archivo-jr");
const botonLimpiarCodigo = elemento<HTMLButtonElement>("boton-limpiar-codigo");
const botonLimpiarConsola = elemento<HTMLButtonElement>("boton-limpiar-consola");
const aviso = elemento<HTMLParagraphElement>("aviso");
const panelConsola = elemento<HTMLElement>("panel-consola");

elemento<HTMLElement>("atajo").textContent = `${teclaModificadora()} Enter`;

const editor = crearEditorJunior({
  parent: elemento<HTMLDivElement>("editor"),
  codigo: ejemploFibonacci,
  etiqueta: "Código del programa Junior",
  descritoPor: "ayuda-teclado-editor",
  alEjecutar: () => ejecutarPrograma(),
});

try {
  const codigoTutorial = sessionStorage.getItem(CLAVE_EJEMPLO);
  if (codigoTutorial !== null) {
    editor.reemplazar(codigoTutorial);
    sessionStorage.removeItem(CLAVE_EJEMPLO);
  }
} catch {
  // El almacenamiento puede estar deshabilitado en el navegador.
}

const consola = crearVistaConsola(
  {
    panel: panelConsola,
    estado: elemento("consola-estado"),
    salida: elemento("consola-salida"),
    pie: elemento("consola-pie"),
    plantillaVacia: elemento<HTMLTemplateElement>("consola-vacia"),
  },
  {
    alIrAlError: (error) => editor.irAlError(error),
    alCambiarEstado(estado) {
      const controles = controlesDeEjecucion(estado);
      // aria-disabled en vez de disabled: el botón conserva el foco de quien lo activó con el teclado.
      botonEjecutar.setAttribute("aria-disabled", String(controles.ejecutarOcupado));
      etiquetaEjecutar.textContent = controles.etiquetaEjecutar;
      botonLimpiarConsola.disabled = controles.limpiarConsolaDeshabilitado;
    },
  },
);

/** En pantallas angostas la consola queda debajo del editor: se lleva a la vista al terminar. */
function mostrarConsolaSiQuedaFuera(): void {
  const { top } = panelConsola.getBoundingClientRect();
  if (top > window.innerHeight - 96) {
    const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    panelConsola.scrollIntoView({ block: "start", behavior: sinMovimiento ? "auto" : "smooth" });
  }
}

const ejecutar = crearSesionDeEjecucion({ editor, consola, alTerminar: mostrarConsolaSiQuedaFuera });

function ejecutarPrograma(): void {
  ejecutar();
}

/* ---------- Avisos de la barra ---------- */

let temporizadorAviso: number | undefined;
function avisar(mensaje: string): void {
  aviso.textContent = mensaje;
  window.clearTimeout(temporizadorAviso);
  temporizadorAviso = window.setTimeout(() => (aviso.textContent = ""), 5000);
}

/* ---------- Controles ---------- */

botonEjecutar.addEventListener("click", ejecutarPrograma);

botonImportar.addEventListener("click", () => archivoJunior.click());
archivoJunior.addEventListener("change", async () => {
  const archivo = archivoJunior.files?.[0];
  archivoJunior.value = "";
  if (!archivo) return;
  try {
    const codigo = await leerArchivoJunior(archivo);
    editor.reemplazar(codigo);
    avisar(`Cargaste ${archivo.name}. Puedes deshacerlo con ${teclaModificadora()}+Z.`);
    editor.vista.focus();
  } catch (error) {
    avisar(error instanceof Error ? error.message : "No se pudo leer el archivo.");
  }
});

botonExportar.addEventListener("click", () => {
  descargarArchivoJunior(editor.codigo());
  avisar("Descarga iniciada: programa.jr");
});

botonEjemplo.addEventListener("click", () => {
  editor.reemplazar(ejemploFibonacci);
  avisar(`Cargaste el ejemplo Fibonacci. Puedes deshacerlo con ${teclaModificadora()}+Z.`);
  editor.vista.focus();
});

botonLimpiarCodigo.addEventListener("click", () => {
  if (editor.codigo().length === 0) return;
  editor.reemplazar("");
  avisar(`Borraste el código. Puedes recuperarlo con ${teclaModificadora()}+Z.`);
  editor.vista.focus();
});

botonLimpiarConsola.addEventListener("click", () => consola.mostrarVacia());

// Cmd/Ctrl+Enter también funciona con el foco fuera del editor (el editor ya lo atiende dentro).
document.addEventListener("keydown", (evento) => {
  if ((evento.metaKey || evento.ctrlKey) && evento.key === "Enter" && !evento.defaultPrevented) {
    evento.preventDefault();
    ejecutarPrograma();
  }
});

consola.mostrarVacia();
