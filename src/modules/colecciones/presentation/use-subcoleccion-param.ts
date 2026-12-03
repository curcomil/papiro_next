"use client";

import { useCallback, useSyncExternalStore } from "react";

// Mismo patrón que el selector de secciones del dashboard: la URL es el store,
// se lee con `useSyncExternalStore` y se escribe con `pushState` (que no
// notifica por sí solo, de ahí el evento propio).

const PARAM = "sub";
const URL_CHANGED_EVENT = "papiro:subcoleccionchange";

function subscribe(onUrlChange: () => void) {
  window.addEventListener("popstate", onUrlChange);
  window.addEventListener(URL_CHANGED_EVENT, onUrlChange);
  return () => {
    window.removeEventListener("popstate", onUrlChange);
    window.removeEventListener(URL_CHANGED_EVENT, onUrlChange);
  };
}

function readFromUrl(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(PARAM);
}

/**
 * Subcolección activa guardada en `?sub=<internal_id>`. Sin parámetro —o con un
 * id que ya no existe— cae a la primera de la lista.
 */
export function useSubcoleccionParam(
  internalIds: readonly string[],
): [string, (internalId: string) => void] {
  const primero = internalIds[0] ?? "";

  const seleccionada = useSyncExternalStore(
    subscribe,
    () => {
      const actual = readFromUrl();
      return actual && internalIds.includes(actual) ? actual : primero;
    },
    () => primero,
  );

  const seleccionar = useCallback((internalId: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set(PARAM, internalId);
    window.history.pushState(null, "", `?${params.toString()}`);
    window.dispatchEvent(new Event(URL_CHANGED_EVENT));
  }, []);

  return [seleccionada, seleccionar];
}
