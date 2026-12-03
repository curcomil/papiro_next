"use client";

import { useExportarItem } from "@/modules/items/presentation/use-exportar-item";

interface Props {
  internalId: string;
}

/** Descarga el ZIP del registro (`dc.xml` + binarios). */
export default function BotonDescargar({ internalId }: Props) {
  const { exportar, exportando } = useExportarItem();

  return (
    <button
      type="button"
      onClick={() => void exportar(internalId)}
      disabled={exportando}
      className="btn btn-outline btn-primary btn-xs home font-normal"
    >
      {exportando ? (
        <span className="loading loading-spinner loading-xs"></span>
      ) : (
        "Descargar"
      )}
    </button>
  );
}
