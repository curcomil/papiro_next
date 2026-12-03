"use client";

import { useEffect, useMemo, useState } from "react";
import { createColeccionDetalleUseCases } from "../application/obtener-coleccion-detalle";
import type { DetalleColeccion } from "../domain/coleccion-detalle";
import { createColeccionDetalleRepository } from "../infrastructure/server-action-coleccion-detalle-repository";

/** Misma convención de siempre: unión discriminada con "loading" por defecto. */
export type EstadoDetalleColeccion =
  | { tipo: "loading" }
  | { tipo: "success"; detalle: DetalleColeccion }
  | { tipo: "error"; message: string; status: number };

export function useDetalleColeccion(
  internalId: string,
): EstadoDetalleColeccion {
  const useCases = useMemo(
    () => createColeccionDetalleUseCases(createColeccionDetalleRepository()),
    [],
  );
  const [estado, setEstado] = useState<EstadoDetalleColeccion>({
    tipo: "loading",
  });

  useEffect(() => {
    let vigente = true;

    useCases.obtenerColeccion(internalId).then((result) => {
      if (!vigente) return;

      setEstado(
        result.success && result.detalle
          ? { tipo: "success", detalle: result.detalle }
          : { tipo: "error", message: result.message, status: result.status },
      );
    });

    return () => {
      vigente = false;
    };
  }, [internalId, useCases]);

  return estado;
}
