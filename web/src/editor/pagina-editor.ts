import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { indentUnit } from "@codemirror/language";
import { diagnosticCount, lintGutter, setDiagnostics } from "@codemirror/lint";
import { EditorState } from "@codemirror/state";
import {
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import ejemploFibonacci from "../ejemplos/fibonacci.jr?raw";
import { ejecutarCodigo, type ErrorJunior, type ResultadoEjecucion } from "./api";
import { modeloDeConsola, type ErrorEnConsola, type ModeloDeConsola } from "./consola";
import { controlesDeEjecucion, crearEjecutor, type EstadoConsola } from "./ejecucion";
import { rangoDelError } from "./errores";
import { junior, resaltadoJunior } from "./lenguaje-junior";

const COMANDO_API = "mvn -f api/pom.xml spring-boot:run";

function elemento<T extends HTMLElement>(id: string): T {
  const encontrado = document.getElementById(id);
  if (!encontrado) throw new Error(`Falta el elemento #${id} en la página del editor`);
  return encontrado as T;
}

const contenedorEditor = elemento<HTMLDivElement>("editor");
const botonEjecutar = elemento<HTMLButtonElement>("boton-ejecutar");
const etiquetaEjecutar = elemento<HTMLSpanElement>("etiqueta-ejecutar");
const botonEjemplo = elemento<HTMLButtonElement>("boton-ejemplo");
const botonLimpiarCodigo = elemento<HTMLButtonElement>("boton-limpiar-codigo");
const botonLimpiarConsola = elemento<HTMLButtonElement>("boton-limpiar-consola");
const aviso = elemento<HTMLParagraphElement>("aviso");
const panelConsola = elemento<HTMLElement>("panel-consola");
const estadoConsola = elemento<HTMLSpanElement>("consola-estado");
const salidaConsola = elemento<HTMLDivElement>("consola-salida");
const pieConsola = elemento<HTMLParagraphElement>("consola-pie");
const plantillaVacia = elemento<HTMLTemplateElement>("consola-vacia");

const esMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const teclaModificadora = esMac ? "⌘" : "Ctrl";
elemento<HTMLElement>("atajo").textContent = `${teclaModificadora} Enter`;

/* ---------- Editor ---------- */

const tema = EditorView.theme({
  "&": { height: "100%", fontSize: "14px", backgroundColor: "#ffffff" },
  ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.65" },
  ".cm-content": { padding: "12px 0", caretColor: "#5b3a6e" },
  ".cm-line": { padding: "0 16px 0 8px" },
  ".cm-cursor, .cm-dropCursor": { borderLeftColor: "#5b3a6e", borderLeftWidth: "2px" },
  ".cm-gutters": { backgroundColor: "#faf9fb", color: "#8a8592", borderRight: "1px solid #ebe8ef" },
  ".cm-lineNumbers .cm-gutterElement": { padding: "0 8px 0 14px" },
  ".cm-activeLine": { backgroundColor: "#f8f6fa" },
  ".cm-activeLineGutter": { backgroundColor: "#f1ecf4", color: "#5b3a6e" },
  "&.cm-focused": { outline: "none" },
  "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground": {
    backgroundColor: "#e6ddee",
  },
  ".cm-tooltip": { border: "1px solid #dcd8e2", borderRadius: "8px", overflow: "hidden" },
  ".cm-diagnostic-error": { borderLeft: "none", fontFamily: "var(--font-sans)", padding: "6px 10px" },
});

/** Al editar, el subrayado del último error deja de corresponder al código: se quita. */
const limpiarErrorAlEditar = EditorView.updateListener.of((actualizacion) => {
  if (actualizacion.docChanged && diagnosticCount(actualizacion.state) > 0) {
    queueMicrotask(() => vista.dispatch(setDiagnostics(vista.state, [])));
  }
});

const vista = new EditorView({
  parent: contenedorEditor,
  state: EditorState.create({
    doc: ejemploFibonacci,
    extensions: [
      lineNumbers(),
      highlightActiveLineGutter(),
      history(),
      drawSelection(),
      highlightActiveLine(),
      EditorState.tabSize.of(4),
      indentUnit.of("    "),
      junior,
      resaltadoJunior,
      lintGutter(),
      keymap.of([
        { key: "Mod-Enter", run: () => (ejecutarPrograma(), true) },
        indentWithTab,
        ...defaultKeymap,
        ...historyKeymap,
      ]),
      EditorView.contentAttributes.of({ "aria-label": "Código del programa Junior" }),
      tema,
      limpiarErrorAlEditar,
    ],
  }),
});

function reemplazarCodigo(texto: string): void {
  vista.dispatch({
    changes: { from: 0, to: vista.state.doc.length, insert: texto },
    selection: { anchor: 0 },
    scrollIntoView: true,
  });
}

function irAlError(error: ErrorJunior): void {
  const rango = rangoDelError(vista.state.doc, error.linea, error.columna);
  if (!rango) return;
  vista.dispatch({
    selection: { anchor: rango.desde, head: rango.hasta },
    effects: EditorView.scrollIntoView(rango.desde, { y: "center" }),
  });
  vista.focus();
}

function marcarError(error: ErrorJunior, etiqueta: string): void {
  const rango = rangoDelError(vista.state.doc, error.linea, error.columna);
  if (!rango) return;
  vista.dispatch(
    setDiagnostics(vista.state, [
      { from: rango.desde, to: rango.hasta, severity: "error", message: `${etiqueta}: ${error.mensaje}` },
    ]),
  );
}

/* ---------- Avisos de la barra ---------- */

let temporizadorAviso: number | undefined;
function avisar(mensaje: string): void {
  aviso.textContent = mensaje;
  window.clearTimeout(temporizadorAviso);
  temporizadorAviso = window.setTimeout(() => (aviso.textContent = ""), 5000);
}

/* ---------- Consola ---------- */

const TEXTOS_DE_ESTADO: Record<Exclude<EstadoConsola, "error">, string> = {
  inactiva: "Lista para ejecutar",
  ejecutando: "Ejecutando…",
  exito: "Sin errores",
};

function ponerEstado(estado: EstadoConsola, textoDeError?: string): void {
  panelConsola.dataset.estado = estado;
  panelConsola.setAttribute("aria-busy", String(estado === "ejecutando"));
  estadoConsola.textContent = estado === "error" ? (textoDeError ?? "Con errores") : TEXTOS_DE_ESTADO[estado];
  const controles = controlesDeEjecucion(estado);
  // aria-disabled en vez de disabled: el botón conserva el foco de quien lo activó con el teclado.
  botonEjecutar.setAttribute("aria-disabled", String(controles.ejecutarOcupado));
  etiquetaEjecutar.textContent = controles.etiquetaEjecutar;
  botonLimpiarConsola.disabled = controles.limpiarConsolaDeshabilitado;
}

function mostrarConsolaVacia(): void {
  salidaConsola.replaceChildren(plantillaVacia.content.cloneNode(true));
  pieConsola.textContent = "";
  ponerEstado("inactiva");
}

/** Escribe el mensaje y resalta el comando para iniciar la API si aparece en él. */
function textoConComando(destino: HTMLElement, mensaje: string): void {
  const partes = mensaje.split(COMANDO_API);
  partes.forEach((parte, indice) => {
    destino.append(parte);
    if (indice < partes.length - 1) {
      const codigo = document.createElement("code");
      codigo.className = "pastilla";
      codigo.textContent = COMANDO_API;
      destino.append(codigo);
    }
  });
}

function tarjetaDeError(error: ErrorEnConsola, original: ErrorJunior): HTMLElement {
  const tarjeta = document.createElement("div");
  tarjeta.className = "tarjeta-error";

  const titulo = document.createElement("p");
  titulo.className = "tarjeta-error__titulo";
  titulo.textContent = error.etiqueta;
  if (error.ubicacion) {
    const ubicacion = document.createElement("span");
    ubicacion.className = "tarjeta-error__ubicacion";
    ubicacion.textContent = ` · ${error.ubicacion}`;
    titulo.append(ubicacion);
  }

  const mensaje = document.createElement("p");
  mensaje.className = "tarjeta-error__mensaje";
  textoConComando(mensaje, error.mensaje);

  tarjeta.append(titulo, mensaje);

  if (error.linea !== null) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "boton boton-secundario boton-chico";
    boton.textContent = `Ir a la línea ${error.linea}`;
    boton.addEventListener("click", () => irAlError(original));
    tarjeta.append(boton);
  }
  return tarjeta;
}

const LINEAS_ANIMADAS = 40;

function dibujarConsola(modelo: ModeloDeConsola, original: ErrorJunior | null): void {
  const fragmento = document.createDocumentFragment();
  modelo.lineas.forEach((texto, indice) => {
    const linea = document.createElement("div");
    linea.className = "linea-consola";
    if (indice === 0 && texto.startsWith("Programa Junior:")) linea.classList.add("linea-consola--programa");
    if (indice < LINEAS_ANIMADAS) {
      linea.classList.add("linea-consola--entra");
      linea.style.setProperty("--retraso", `${Math.min(indice, 12) * 14}ms`);
    }
    linea.textContent = texto;
    fragmento.append(linea);
  });
  if (modelo.error && original) fragmento.append(tarjetaDeError(modelo.error, original));
  salidaConsola.replaceChildren(fragmento);
  salidaConsola.scrollTop = 0;
  pieConsola.textContent = modelo.pie;
}

/* ---------- Ejecución ---------- */

function mostrarResultado(resultado: ResultadoEjecucion, codigo: string): void {
  const modelo = modeloDeConsola(resultado);
  dibujarConsola(modelo, resultado.error);

  if (resultado.error && modelo.error) {
    const ubicacion = modelo.error.linea !== null ? ` en la línea ${modelo.error.linea}` : "";
    ponerEstado("error", `${modelo.error.etiqueta}${ubicacion}`);
    // Si el código cambió mientras corría, la posición ya no corresponde: solo se muestra en la consola.
    if (vista.state.doc.toString() === codigo) marcarError(resultado.error, modelo.error.etiqueta);
  } else {
    ponerEstado("exito");
  }
}

const correr = crearEjecutor(async (codigo) => {
  ponerEstado("ejecutando");
  vista.dispatch(setDiagnostics(vista.state, []));

  let resultado: ResultadoEjecucion;
  try {
    resultado = await ejecutarCodigo(codigo);
    mostrarResultado(resultado, codigo);
  } catch (causa) {
    // Ninguna falla inesperada puede dejar la página en "Ejecutando…".
    resultado = {
      exito: false,
      salida: [],
      error: {
        tipo: "EJECUCION",
        linea: null,
        columna: null,
        mensaje: `La página no pudo mostrar el resultado (${String(causa)}). Vuelve a intentar.`,
      },
      salidaTruncada: false,
      duracionMs: 0,
    };
    mostrarResultado(resultado, codigo);
  }
  mostrarConsolaSiQuedaFuera();
  return resultado;
});

/** En pantallas angostas la consola queda debajo del editor: se lleva a la vista al terminar. */
function mostrarConsolaSiQuedaFuera(): void {
  const { top } = panelConsola.getBoundingClientRect();
  if (top > window.innerHeight - 96) {
    const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    panelConsola.scrollIntoView({ block: "start", behavior: sinMovimiento ? "auto" : "smooth" });
  }
}

function ejecutarPrograma(): void {
  void correr(vista.state.doc.toString());
}

/* ---------- Controles ---------- */

botonEjecutar.addEventListener("click", ejecutarPrograma);

botonEjemplo.addEventListener("click", () => {
  reemplazarCodigo(ejemploFibonacci);
  avisar(`Cargaste el ejemplo Fibonacci. Puedes deshacerlo con ${teclaModificadora}+Z.`);
  vista.focus();
});

botonLimpiarCodigo.addEventListener("click", () => {
  if (vista.state.doc.length === 0) return;
  reemplazarCodigo("");
  avisar(`Borraste el código. Puedes recuperarlo con ${teclaModificadora}+Z.`);
  vista.focus();
});

botonLimpiarConsola.addEventListener("click", mostrarConsolaVacia);

// Cmd/Ctrl+Enter también funciona con el foco fuera del editor (el editor ya lo atiende dentro).
document.addEventListener("keydown", (evento) => {
  if ((evento.metaKey || evento.ctrlKey) && evento.key === "Enter" && !evento.defaultPrevented) {
    evento.preventDefault();
    ejecutarPrograma();
  }
});

mostrarConsolaVacia();
