import { apiEnLinea, type ErrorJunior, type ResultadoEjecucion } from "./api";
import { modeloDeConsola, type ErrorEnConsola, type ModeloDeConsola } from "./consola";
import type { EstadoConsola } from "./ejecucion";

const COMANDO_API = "mvn -f api/pom.xml spring-boot:run";
const LINEAS_ANIMADAS = 40;
const ESPERA_ANTES_DEL_AVISO_MS = 4000;

const TEXTOS_DE_ESTADO: Record<Exclude<EstadoConsola, "error">, string> = {
  inactiva: "Lista para ejecutar",
  ejecutando: "Ejecutando…",
  exito: "Sin errores",
};

export interface ElementosConsola {
  /** Contenedor con data-estado (pinta el LED "la señal"). */
  panel: HTMLElement;
  estado: HTMLElement;
  salida: HTMLElement;
  pie: HTMLElement;
  plantillaVacia: HTMLTemplateElement;
}

export interface OpcionesConsola {
  alIrAlError: (error: ErrorJunior) => void;
  alCambiarEstado?: (estado: EstadoConsola) => void;
}

export interface VistaConsola {
  ponerEstado(estado: EstadoConsola, textoDeError?: string): void;
  mostrarVacia(): void;
  /** Dibuja el resultado, deja el estado final y devuelve el modelo mostrado. */
  mostrarResultado(resultado: ResultadoEjecucion): ModeloDeConsola;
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

function tarjetaDeError(error: ErrorEnConsola, original: ErrorJunior, alIrAlError: (e: ErrorJunior) => void) {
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
    boton.addEventListener("click", () => alIrAlError(original));
    tarjeta.append(boton);
  }
  return tarjeta;
}

/** Consola de salida del intérprete: líneas tal cual, tarjeta de error y estado con "la señal". */
export function crearVistaConsola(elementos: ElementosConsola, opciones: OpcionesConsola): VistaConsola {
  const { panel, estado, salida, pie, plantillaVacia } = elementos;

  let temporizadorEspera: number | undefined;

  function ponerEstado(nuevo: EstadoConsola, textoDeError?: string): void {
    window.clearTimeout(temporizadorEspera);
    panel.dataset.estado = nuevo;
    panel.setAttribute("aria-busy", String(nuevo === "ejecutando"));
    estado.textContent = nuevo === "error" ? (textoDeError ?? "Con errores") : TEXTOS_DE_ESTADO[nuevo];
    // El intérprete en línea (plan gratuito) se duerme sin uso: la primera ejecución puede tardar.
    if (nuevo === "ejecutando" && apiEnLinea()) {
      temporizadorEspera = window.setTimeout(() => {
        estado.textContent = "Despertando el intérprete, puede tardar hasta un minuto…";
      }, ESPERA_ANTES_DEL_AVISO_MS);
    }
    opciones.alCambiarEstado?.(nuevo);
  }

  function dibujar(modelo: ModeloDeConsola, original: ErrorJunior | null): void {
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
    if (modelo.error && original) fragmento.append(tarjetaDeError(modelo.error, original, opciones.alIrAlError));
    salida.replaceChildren(fragmento);
    salida.scrollTop = 0;
    pie.textContent = modelo.pie;
  }

  return {
    ponerEstado,
    mostrarVacia() {
      salida.replaceChildren(plantillaVacia.content.cloneNode(true));
      pie.textContent = "";
      ponerEstado("inactiva");
    },
    mostrarResultado(resultado) {
      const modelo = modeloDeConsola(resultado);
      dibujar(modelo, resultado.error);
      if (modelo.error) {
        const ubicacion = modelo.error.linea !== null ? ` en la línea ${modelo.error.linea}` : "";
        ponerEstado("error", `${modelo.error.etiqueta}${ubicacion}`);
      } else {
        ponerEstado("exito");
      }
      return modelo;
    },
  };
}
