"use client";

import Link from "next/link";
import BotonCambiarEstado from "@/modules/pendientes/presentation/BotonCambiarEstado";
import BotonDescargar from "@/modules/pendientes/presentation/BotonDescargar";
import BotonEliminar from "@/modules/pendientes/presentation/BotonEliminar";
import MiniaturaPendiente from "@/modules/pendientes/presentation/MiniaturaPendiente";
import {
  rutaArchivos,
  rutaClasificar,
} from "@/modules/pendientes/presentation/rutas";
import { useCambiarEstado } from "@/modules/items/presentation/use-cambiar-estado";
import type { ResultadoBusqueda } from "../domain/resultado-busqueda";

const ICONO_OCULTO = (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="size-3"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
    />
  </svg>
);

interface Props {
  resultado: ResultadoBusqueda;
  /** URL del buscador, para que los paneles vuelvan aquí (`?from=`). */
  desde: string;
  /** Se llama tras borrar o publicar, para refrescar los resultados. */
  onActualizado: () => void;
  /** Abre el modal informativo; solo desde la miniatura. */
  onAbrir: () => void;
}

/**
 * Card de un resultado de búsqueda. Con `permisos: false` no muestra ninguna
 * acción; el modal solo se abre desde la miniatura para no interceptarlas.
 */
export default function TarjetaResultado({
  resultado,
  desde,
  onActualizado,
  onAbrir,
}: Props) {
  const oculto = resultado.estado === "hidden";
  const { cambiarEstado, cambiando } = useCambiarEstado();

  const cambiar = async (estado: "published" | "hidden") => {
    const ok = await cambiarEstado({
      coleccionInternalId: resultado.coleccionInternalId,
      internalId: resultado.internalId,
      estado,
    });

    if (ok) onActualizado();
  };

  return (
    <article className="card w-full border border-primary/20 bg-base-100 card-sm shadow-sm transition-all hover:border-primary/50 hover:shadow-md">
      <div className="card-body gap-3">
        <div className="flex flex-row gap-3">
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
            <div className="min-w-0">
              <h3
                title={resultado.titulo}
                className="home truncate text-base leading-snug font-normal text-base-content"
              >
                {resultado.titulo}
              </h3>

              {resultado.autor && (
                <p className="home truncate text-xs font-light text-base-content/40">
                  {resultado.autor}
                </p>
              )}

              {resultado.clasificacionLocal && (
                <p className="home truncate text-xs font-light text-base-content/50">
                  {resultado.clasificacionLocal}
                </p>
              )}
            </div>

            {oculto && (
              <p className="home text-xs font-light text-base-content/50">
                Registro oculto
              </p>
            )}

            {/* Sin permisos no se ofrece ninguna acción. */}
            {resultado.permisos && (
              <div className="flex flex-wrap gap-2">
                <Link
                  href={rutaArchivos(resultado.internalId, desde)}
                  className="btn btn-outline btn-primary btn-xs home font-normal"
                >
                  Ver archivos
                </Link>
                <Link
                  href={rutaClasificar(resultado.internalId, desde)}
                  className="btn btn-outline btn-primary btn-xs home font-normal"
                >
                  Clasificar
                </Link>
                <BotonDescargar internalId={resultado.internalId} />
                <BotonEliminar
                  coleccionInternalId={resultado.coleccionInternalId}
                  internalId={resultado.internalId}
                  titulo={resultado.titulo}
                  onEliminado={onActualizado}
                />
              </div>
            )}
          </div>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={onAbrir}
              aria-label={`Ver ficha de ${resultado.titulo}`}
              className="group block cursor-pointer overflow-hidden rounded-sm transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <MiniaturaPendiente
                portada={resultado.portada}
                titulo={resultado.titulo}
                className={`h-40 w-28 ${oculto ? "grayscale" : ""}`}
              />
            </button>

            {oculto && (
              <span className="badge badge-sm absolute top-2 left-2 gap-1 border-0 bg-base-100/90 text-base-content/70 shadow-sm">
                {ICONO_OCULTO}
                Oculto
              </span>
            )}
          </div>
        </div>

        {resultado.permisos && oculto && (
          <div>
            <BotonCambiarEstado
              etiqueta="Publicar"
              clase="btn btn-primary btn-sm home h-9 w-full text-sm font-normal"
              tituloConfirmacion="¿Estás segurx que deseas publicar este registro?"
              mensaje="Se moverán sus archivos a la carpeta publicada y pasará a verse en el catálogo."
              botonConfirmar="Publicar"
              onConfirmar={() => cambiar("published")}
              cargando={cambiando}
            />
          </div>
        )}
      </div>
    </article>
  );
}
