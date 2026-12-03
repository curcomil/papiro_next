"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { createRegistrosUseCases } from "../application/listar-registros";
import type { RegistroColeccion } from "../domain/registro-coleccion";
import type { PaginacionRegistros } from "../domain/registros-repository";
import { createRegistrosRepository } from "../infrastructure/server-action-registros-repository";

const CONFIRM_COLOR = "oklch(42% 0.09 330)";
const SIN_PAGINACION: PaginacionRegistros = { hasMore: false, nextCursor: null };

/**
 * Misma convención de siempre. Aquí sí hay "idle": la petición solo tiene
 * sentido cuando hay una subcolección elegida.
 */
export type EstadoRegistros =
  | { tipo: "idle" }
  | { tipo: "loading" }
  | { tipo: "success"; registros: RegistroColeccion[] }
  | { tipo: "error"; message: string; status: number };

export function useRegistros(
  coleccionSetspec: string,
  subcoleccionSetspec: string,
) {
  const useCases = useMemo(
    () => createRegistrosUseCases(createRegistrosRepository()),
    [],
  );
  const [estado, setEstado] = useState<EstadoRegistros>({ tipo: "idle" });
  const [paginacion, setPaginacion] =
    useState<PaginacionRegistros>(SIN_PAGINACION);
  const [cargandoMas, setCargandoMas] = useState(false);
  /** Cambiar la versión vuelve a pedir la primera página. */
  const [version, setVersion] = useState(0);

  const clave =
    coleccionSetspec && subcoleccionSetspec
      ? `${coleccionSetspec}/${subcoleccionSetspec}`
      : "";

  useEffect(() => {
    if (!clave) {
      setEstado({ tipo: "idle" });
      setPaginacion(SIN_PAGINACION);
      return;
    }

    let vigente = true;
    setEstado({ tipo: "loading" });
    setPaginacion(SIN_PAGINACION);

    useCases.listarRegistros(coleccionSetspec, subcoleccionSetspec).then(
      (result) => {
        if (!vigente) return;

        if (result.success) {
          setEstado({ tipo: "success", registros: result.registros });
          setPaginacion(result.paginacion);
        } else {
          setEstado({
            tipo: "error",
            message: result.message,
            status: result.status,
          });
        }
      },
    );

    return () => {
      vigente = false;
    };
  }, [clave, coleccionSetspec, subcoleccionSetspec, useCases, version]);

  const recargar = useCallback(() => {
    setVersion((actual) => actual + 1);
  }, []);

  /** Añade la siguiente página sin vaciar la lista ya visible. */
  const cargarMas = useCallback(async () => {
    if (cargandoMas || !paginacion.nextCursor || estado.tipo !== "success") {
      return;
    }

    setCargandoMas(true);
    const result = await useCases.listarRegistros(
      coleccionSetspec,
      subcoleccionSetspec,
      paginacion.nextCursor,
    );
    setCargandoMas(false);

    if (!result.success) {
      await Swal.fire({
        icon: "error",
        title: "No se pudieron cargar más registros",
        text: result.message,
        confirmButtonColor: CONFIRM_COLOR,
      });
      return;
    }

    setEstado({
      tipo: "success",
      registros: [...estado.registros, ...result.registros],
    });
    setPaginacion(result.paginacion);
  }, [
    cargandoMas,
    paginacion.nextCursor,
    estado,
    useCases,
    coleccionSetspec,
    subcoleccionSetspec,
  ]);

  return {
    estado,
    recargar,
    cargarMas,
    cargandoMas,
    hayMas: paginacion.hasMore,
  };
}
