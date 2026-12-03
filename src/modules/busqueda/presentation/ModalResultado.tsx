"use client";

import { useEffect } from "react";
import { rutaMiniatura } from "@/modules/colecciones/infrastructure/miniatura-url";
import type { ResultadoBusqueda } from "../domain/resultado-busqueda";

const ICONO_DOCUMENTO = (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="size-12"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m3.75 9v6m3-3h-6m-1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
    />
  </svg>
);

/**
 * Enlace a Catarina, la plataforma original. Los items importados guardan la
 * URL completa en `metadata.url`; `catarina.udlap.mx/ximg` es el patrón que
 * usó el script de importación. Sin URL no se ofrece el botón.
 */
const CATARINA = "https://catarina.udlap.mx/ximg";

interface Props {
  resultado: ResultadoBusqueda;
  onCerrar: () => void;
}

/**
 * Solo un resumen. El registro completo —con todos sus campos y el label que
 * define `colecciones.schema[x].frontend`— se consulta en Catarina: la
 * proyección del buscador no trae el schema de la colección.
 */
export default function ModalResultado({ resultado, onCerrar }: Props) {
  const imagen = rutaMiniatura(resultado.portada);

  // ESC cierra el modal, igual que la ✕ o el fondo.
  useEffect(() => {
    const alPulsar = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCerrar();
    };

    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [onCerrar]);

  const campos: { etiqueta: string; valor: string }[] = [
    { etiqueta: "ID", valor: resultado.internalId },
    { etiqueta: "Título", valor: resultado.titulo },
    { etiqueta: "Autor", valor: resultado.autor },
    { etiqueta: "Clasificación local", valor: resultado.clasificacionLocal },
  ].filter((campo) => campo.valor);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={resultado.titulo}
      className="modal modal-open"
    >
      <div className="modal-box w-11/12 max-w-4xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="login min-w-0 truncate text-xl text-base-content">
            {resultado.titulo}
          </h2>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="btn btn-ghost btn-sm btn-square shrink-0"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Izquierda: portada */}
          <div className="flex items-start justify-center overflow-hidden rounded-sm border border-primary/20 bg-base-200">
            {imagen ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imagen}
                alt={resultado.titulo}
                className="max-h-[60vh] w-full object-contain"
              />
            ) : (
              <div className="flex h-64 w-full items-center justify-center text-base-content/30">
                {ICONO_DOCUMENTO}
              </div>
            )}
          </div>

          {/* Derecha: resumen del registro, con el enlace justo debajo */}
          <div className="flex flex-col gap-4">
            <dl className="flex flex-col gap-2">
              {campos.map(({ etiqueta, valor }) => (
                <div key={etiqueta} className="flex flex-col">
                  <dt className="home text-xs font-normal tracking-widest text-base-content/50 uppercase">
                    {etiqueta}
                  </dt>
                  <dd className="home text-sm font-light break-words text-base-content">
                    {valor}
                  </dd>
                </div>
              ))}
            </dl>

            {/* Un registro oculto no está publicado en Catarina. */}
            {resultado.estado !== "hidden" && (
              <button
                type="button"
                disabled={!CATARINA}
                className="btn btn-outline btn-primary btn-sm home self-start font-normal"
              >
                Ver en Catarina
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="modal-backdrop" onClick={onCerrar} />
    </div>
  );
}
