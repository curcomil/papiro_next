"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { CampoAvanzado } from "../domain/busqueda-repository";

// Mismo patrón que el selector de subcolección: la URL es el store, se lee con
// `useSyncExternalStore` y se escribe con `pushState` (que no notifica por sí
// solo, de ahí el evento propio).

const URL_CHANGED_EVENT = "papiro:busquedachange";

const CAMPOS: CampoAvanzado[] = ["internal_id", "titulo", "autor"];

export type ModoBusqueda = "general" | "especifica";

export interface EstadoUrlBusqueda {
  modo: ModoBusqueda;
  termino: string;
  campo: CampoAvanzado;
  /** `{ campo: valor }`; en la URL viaja como `f_<campo>=<valor>`. */
  filtros: Record<string, string>;
}

const INICIAL: EstadoUrlBusqueda = {
  modo: "general",
  termino: "",
  campo: "internal_id",
  filtros: {},
};

function subscribe(onUrlChange: () => void) {
  window.addEventListener("popstate", onUrlChange);
  window.addEventListener(URL_CHANGED_EVENT, onUrlChange);
  return () => {
    window.removeEventListener("popstate", onUrlChange);
    window.removeEventListener(URL_CHANGED_EVENT, onUrlChange);
  };
}

/**
 * `useSyncExternalStore` compara el snapshot por identidad: hay que devolver
 * siempre el mismo objeto mientras la URL no cambie, o entra en bucle.
 */
let ultimoSearch = "\u0000";
let ultimoEstado: EstadoUrlBusqueda = INICIAL;

function leerUrl(): EstadoUrlBusqueda {
  if (typeof window === "undefined") return INICIAL;

  const search = window.location.search;
  if (search === ultimoSearch) return ultimoEstado;

  ultimoSearch = search;
  ultimoEstado = parsear(search);
  return ultimoEstado;
}

function parsear(search: string): EstadoUrlBusqueda {
  const params = new URLSearchParams(search);

  const filtros: Record<string, string> = {};
  for (const [clave, valor] of params.entries()) {
    if (clave.startsWith("f_") && clave.length > 2 && valor) {
      filtros[clave.slice(2)] = valor;
    }
  }

  const campo = params.get("c");

  return {
    modo: params.get("m") === "especifica" ? "especifica" : "general",
    termino: params.get("q") ?? "",
    campo: CAMPOS.includes(campo as CampoAvanzado)
      ? (campo as CampoAvanzado)
      : "internal_id",
    filtros,
  };
}

function escribirUrl(estado: EstadoUrlBusqueda) {
  const params = new URLSearchParams(window.location.search);

  params.set("m", estado.modo);

  if (estado.termino.trim()) params.set("q", estado.termino);
  else params.delete("q");

  if (estado.modo === "especifica") params.set("c", estado.campo);
  else params.delete("c");

  // Los filtros se rehacen completos para no arrastrar los que ya no aplican.
  for (const clave of [...params.keys()]) {
    if (clave.startsWith("f_")) params.delete(clave);
  }
  for (const [campo, valor] of Object.entries(estado.filtros)) {
    params.set(`f_${campo}`, valor);
  }

  window.history.pushState(null, "", `?${params.toString()}`);
  window.dispatchEvent(new Event(URL_CHANGED_EVENT));
}

/** Estado de la búsqueda en la URL: modo, término, campo y filtros. */
export function useBusquedaParam(): [
  EstadoUrlBusqueda,
  (estado: EstadoUrlBusqueda) => void,
] {
  const estado = useSyncExternalStore(subscribe, leerUrl, () => INICIAL);

  const escribir = useCallback((siguiente: EstadoUrlBusqueda) => {
    escribirUrl(siguiente);
  }, []);

  return [estado, escribir];
}
