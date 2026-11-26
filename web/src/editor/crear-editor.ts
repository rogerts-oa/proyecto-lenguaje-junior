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
import type { ErrorJunior } from "./api";
import { rangoDelError } from "./errores";
import { junior, resaltadoJunior } from "./lenguaje-junior";

export interface OpcionesEditor {
  parent: HTMLElement;
  codigo: string;
  /** Nombre accesible del área de código. */
  etiqueta: string;
  /** id del texto visible que explica cómo salir del editor con el teclado. */
  descritoPor?: string;
  /** Cmd/Ctrl+Enter dentro del editor. */
  alEjecutar: () => void;
  /** Se llama después de cada cambio del texto. */
  alCambiar?: () => void;
}

export interface EditorJunior {
  vista: EditorView;
  codigo(): string;
  /** Reemplaza todo el texto como una transacción que se puede deshacer. */
  reemplazar(texto: string): void;
  marcarError(error: ErrorJunior, etiqueta: string): void;
  limpiarError(): void;
  irAlError(error: ErrorJunior): void;
}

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

/** Editor de código Junior (CodeMirror 6) con resaltado, historial y marcas de error. */
export function crearEditorJunior(opciones: OpcionesEditor): EditorJunior {
  const alActualizar = EditorView.updateListener.of((actualizacion) => {
    if (!actualizacion.docChanged) return;
    // Al editar, el subrayado del último error deja de corresponder al código: se quita.
    if (diagnosticCount(actualizacion.state) > 0) {
      queueMicrotask(() => vista.dispatch(setDiagnostics(vista.state, [])));
    }
    opciones.alCambiar?.();
  });

  const vista = new EditorView({
    parent: opciones.parent,
    state: EditorState.create({
      doc: opciones.codigo,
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
          { key: "Mod-Enter", run: () => (opciones.alEjecutar(), true) },
          indentWithTab,
          ...defaultKeymap,
          ...historyKeymap,
        ]),
        EditorView.contentAttributes.of({
          "aria-label": opciones.etiqueta,
          ...(opciones.descritoPor ? { "aria-describedby": opciones.descritoPor } : {}),
        }),
        tema,
        alActualizar,
      ],
    }),
  });

  return {
    vista,
    codigo: () => vista.state.doc.toString(),
    reemplazar(texto) {
      vista.dispatch({
        changes: { from: 0, to: vista.state.doc.length, insert: texto },
        selection: { anchor: 0 },
        scrollIntoView: true,
      });
    },
    marcarError(error, etiqueta) {
      const rango = rangoDelError(vista.state.doc, error.linea, error.columna);
      if (!rango) return;
      vista.dispatch(
        setDiagnostics(vista.state, [
          { from: rango.desde, to: rango.hasta, severity: "error", message: `${etiqueta}: ${error.mensaje}` },
        ]),
      );
    },
    limpiarError() {
      vista.dispatch(setDiagnostics(vista.state, []));
    },
    irAlError(error) {
      const rango = rangoDelError(vista.state.doc, error.linea, error.columna);
      if (!rango) return;
      vista.dispatch({
        selection: { anchor: rango.desde, head: rango.hasta },
        effects: EditorView.scrollIntoView(rango.desde, { y: "center" }),
      });
      vista.focus();
    },
  };
}
