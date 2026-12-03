"use client";

import { useCallback, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { createActualizarEstadoUseCases } from "../application/actualizar-estado";
import type { ActualizarEstadoEntrada } from "../domain/actualizar-estado";
import { createItemRepository } from "../infrastructure/server-action-item-repository";

const CONFIRM_COLOR = "oklch(42% 0.09 330)";

/** Cambia el estado de un item: `PUT /updatestatus`. */
export function useCambiarEstado() {
  const useCases = useMemo(
    () => createActualizarEstadoUseCases(createItemRepository()),
    [],
  );
  const [cambiando, setCambiando] = useState(false);

  const cambiarEstado = useCallback(
    async (entrada: ActualizarEstadoEntrada): Promise<boolean> => {
      setCambiando(true);
      const result = await useCases.actualizarEstado(entrada);
      setCambiando(false);

      if (!result.success) {
        await Swal.fire({
          icon: "error",
          title: "No se pudo cambiar el estado del registro",
          text: result.message,
          confirmButtonColor: CONFIRM_COLOR,
        });
        return false;
      }

      await Swal.fire({
        icon: "success",
        title: result.message,
        timer: 1500,
        showConfirmButton: false,
        timerProgressBar: true,
      });

      return true;
    },
    [useCases],
  );

  return { cambiarEstado, cambiando };
}
