import { crearEditorJunior } from "./crear-editor";
import { CLAVE_EJEMPLO } from "./archivos-junior";
import { controlesDeEjecucion } from "./ejecucion";
import { crearSesionDeEjecucion } from "./sesion-de-ejecucion";
import { teclaModificadora } from "./teclado";
import { crearVistaConsola } from "./vista-consola";

function parte<T extends Element>(raiz: Element, selector: string): T {
  const encontrado = raiz.querySelector<T>(selector);
  if (!encontrado) throw new Error(`Falta ${selector} en el ejemplo interactivo`);
  return encontrado;
}

function iniciar(raiz: HTMLElement): void {
  const contenedorEditor = parte<HTMLElement>(raiz, "[data-editor]");
  const original = parte<HTMLElement>(raiz, "[data-codigo]").textContent ?? "";
  const botonEjecutar = parte<HTMLButtonElement>(raiz, "[data-ejecutar]");
  const etiquetaEjecutar = parte<HTMLElement>(raiz, "[data-etiqueta-ejecutar]");
  const botonRestaurar = parte<HTMLButtonElement>(raiz, "[data-restaurar]");
  parte<HTMLElement>(raiz, "[data-atajo]").textContent = `${teclaModificadora()} Enter`;

  // El <pre> es la versión sin JavaScript; el editor lo reemplaza.
  contenedorEditor.replaceChildren();
  const editor = crearEditorJunior({
    parent: contenedorEditor,
    codigo: original,
    etiqueta: raiz.dataset.etiqueta ?? "Código del ejemplo",
    descritoPor: parte<HTMLElement>(raiz, "[data-ayuda-teclado]").id,
    alEjecutar: () => ejecutar(),
    alCambiar: () => {
      botonRestaurar.disabled = editor.codigo() === original;
    },
  });

  const consola = crearVistaConsola(
    {
      panel: parte(raiz, "[data-panel-consola]"),
      estado: parte(raiz, "[data-consola-estado]"),
      salida: parte(raiz, "[data-consola-salida]"),
      pie: parte(raiz, "[data-consola-pie]"),
      plantillaVacia: parte<HTMLTemplateElement>(raiz, "template[data-consola-vacia]"),
    },
    {
      alIrAlError: (error) => editor.irAlError(error),
      alCambiarEstado(estado) {
        const controles = controlesDeEjecucion(estado);
        botonEjecutar.setAttribute("aria-disabled", String(controles.ejecutarOcupado));
        etiquetaEjecutar.textContent = controles.etiquetaEjecutar;
      },
    },
  );

  const ejecutar = crearSesionDeEjecucion({ editor, consola });

  parte<HTMLButtonElement>(raiz, "[data-abrir-editor]").addEventListener("click", () => {
    try {
      sessionStorage.setItem(CLAVE_EJEMPLO, editor.codigo());
      window.location.assign("/editor");
    } catch {
      window.alert("No se pudo abrir el ejemplo. Comprueba que el almacenamiento del navegador esté habilitado.");
    }
  });
  botonEjecutar.addEventListener("click", () => ejecutar());
  botonRestaurar.addEventListener("click", () => {
    editor.reemplazar(original);
    editor.vista.focus();
    // La consola no debe seguir mostrando el resultado del código que se descartó.
    ejecutar();
  });

  consola.mostrarVacia();
  // La lección muestra de inmediato su ejemplo funcionando con el intérprete real.
  ejecutar();
}

export function iniciarEjemplosInteractivos(): void {
  document.querySelectorAll<HTMLElement>("[data-ejemplo-interactivo]").forEach(iniciar);
}
