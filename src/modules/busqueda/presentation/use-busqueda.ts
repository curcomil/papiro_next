"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Swal from "sweetalert2";
import { createBusquedaUseCases } from "../application/buscar";
import type {
  ConsultaAvanzada,
  ConsultaGeneral,
} from "../domain/busqueda-repository";
import type {
  BusquedaResult,
  Facetas,
  PaginacionBusqueda,
  ResultadoBusqueda,
} from "../domain/resultado-busqueda";
import { createBusquedaRepository } from "../infrastructure/server-action-busqueda-repository";

const CONFIRM_COLOR = "oklch(42% 0.09 330)";
const SIN_PAGINACION: PaginacionBusqueda = { hasMore: false, nextCursor: null };

export type EstadoBusqueda =
  | { tipo: "idle" }
  | {
      tipo: "success";
      resultados: ResultadoBusqueda[];
      total: number;
      facetas: Facetas;
    }
  | { tipo: "error"; message: string; status: number };

/** Última consulta: sirve para pedir la página siguiente con el mismo criterio. */
type Consulta =
  | { modo: "general"; general: ConsultaGeneral }
  | { modo: "avanzada"; avanzada: ConsultaAvanzada };

export function useBusqueda() {
  const useCases = useMemo(
    () => createBusquedaUseCases(createBusquedaRepository()),
    [],
  );
  const [estado, setEstado] = useState<EstadoBusqueda>({ tipo: "idle" });
  /** Petición en curso: la lista anterior se mantiene atenuada, sin vaciarse. */
  const [buscando, setBuscando] = useState(false);
  const [paginacion, setPaginacion] =
    useState<PaginacionBusqueda>(SIN_PAGINACION);
  const [cargandoMas, setCargandoMas] = useState(false);
  const ultima = useRef<Consulta | null>(null);

  const correr = useCallback(
    async (consulta: Consulta): Promise<BusquedaResult> => {
      ultima.current = consulta;
      setBuscando(true);
      setPaginacion(SIN_PAGINACION);

      const result =
        consulta.modo === "general"
          ? await useCases.buscarGeneral(consulta.general)
          : await useCases.buscarAvanzada(consulta.avanzada);

      setBuscando(false);

      if (result.success) {
        setEstado({
          tipo: "success",
          resultados: result.resultados,
          total: result.total,
          facetas: result.facetas,
        });
        setPaginacion(result.paginacion);
      } else {
        setEstado({
          tipo: "error",
          message: result.message,
          status: result.status,
        });
      }

      return result;
    },
    [useCases],
  );

  const buscarGeneral = useCallback(
    (general: ConsultaGeneral) => correr({ modo: "general", general }),
    [correr],
  );

  const buscarAvanzada = useCallback(
    (avanzada: ConsultaAvanzada) => correr({ modo: "avanzada", avanzada }),
    [correr],
  );

  /** Añade la página siguiente sin vaciar los resultados ya visibles. */
  const cargarMas = useCallback(async () => {
    const consulta = ultima.current;
    if (!consulta || !paginacion.nextCursor || estado.tipo !== "success") {
      return;
    }
    if (cargandoMas) return;

    setCargandoMas(true);

    const result =
      consulta.modo === "general"
        ? await useCases.buscarGeneral({
            ...consulta.general,
            cursor: paginacion.nextCursor,
          })
        : await useCases.buscarAvanzada({
            ...consulta.avanzada,
            cursor: paginacion.nextCursor,
          });

    setCargandoMas(false);

    if (!result.success) {
      await Swal.fire({
        icon: "error",
        title: "No se pudo cargar más resultados",
        text: result.message,
        confirmButtonColor: CONFIRM_COLOR,
      });
      return;
    }

    setEstado({
      tipo: "success",
      resultados: [...estado.resultados, ...result.resultados],
      total: result.total,
      facetas: estado.facetas,
    });
    setPaginacion(result.paginacion);
  }, [cargandoMas, paginacion.nextCursor, estado, useCases]);

  /** Repite la última búsqueda desde la primera página (tras borrar o publicar). */
  const recargar = useCallback(() => {
    const consulta = ultima.current;
    if (consulta) void correr(consulta);
  }, [correr]);

  return {
    estado,
    buscando,
    buscarGeneral,
    buscarAvanzada,
    cargarMas,
    cargandoMas,
    recargar,
    hayMas: paginacion.hasMore,
  };
}
