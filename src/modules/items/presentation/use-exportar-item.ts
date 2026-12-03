"use client";

import { useCallback, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { createExportarItemUseCases } from "../application/exportar-item";
import { createItemRepository } from "../infrastructure/server-action-item-repository";

const CONFIRM_COLOR = "oklch(42% 0.09 330)";

export function useExportarItem() {
  const useCases = useMemo(
    () => createExportarItemUseCases(createItemRepository()),
    [],
  );
  const [exportando, setExportando] = useState(false);

  const exportar = useCallback(
    async (internalId: string): Promise<boolean> => {
      setExportando(true);
      const result = await useCases.exportarItem(internalId);
      setExportando(false);

      if (!result.success || !result.contenido) {
        await Swal.fire({
          icon: "error",
          title: "No se pudo descargar el registro",
          text: result.message,
          confirmButtonColor: CONFIRM_COLOR,
        });
        return false;
      }

      // El base64 vuelve a ser binario y se descarga con un enlace temporal.
      const binario = atob(result.contenido);
      const bytes = new Uint8Array(binario.length);
      for (let i = 0; i < binario.length; i += 1) {
        bytes[i] = binario.charCodeAt(i);
      }

      const url = URL.createObjectURL(
        new Blob([bytes], { type: "application/zip" }),
      );
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = result.nombre;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      URL.revokeObjectURL(url);

      return true;
    },
    [useCases],
  );

  return { exportar, exportando };
}
