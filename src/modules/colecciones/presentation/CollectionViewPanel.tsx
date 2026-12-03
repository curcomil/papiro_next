"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { coincide } from "../domain/busqueda";
import TarjetaRegistro from "./TarjetaRegistro";
import { rutaVistaColeccion } from "./rutas";
import { useDetalleColeccion } from "./use-detalle-coleccion";
import { useRegistros } from "./use-registros";
import { useSubcoleccionParam } from "./use-subcoleccion-param";

interface Props {
  internalId: string;
}

export default function CollectionViewPanel({ internalId }: Props) {
  const estadoDetalle = useDetalleColeccion(internalId);

  const [busqueda, setBusqueda] = useState("");
  const [busquedaRegistros, setBusquedaRegistros] = useState("");

  const detalle = estadoDetalle.tipo === "success" ? estadoDetalle.detalle : null;
  const idsSubcolecciones = detalle?.subcolecciones.map((sub) => sub.internalId) ?? [];

  // La subcolección vive en `?sub=<internal_id>`: así el navegador puede
  // volver a la anterior. Sin parámetro cae a la primera.
  const [subcoleccionId, seleccionarSubcoleccion] =
    useSubcoleccionParam(idsSubcolecciones);

  const subcoleccion = detalle?.subcolecciones.find(
    (sub) => sub.internalId === subcoleccionId,
  );

  // Se dispara sola en cuanto hay colección y subcolección elegida.
  const {
    estado: estadoRegistros,
    recargar,
    cargarMas,
    cargandoMas,
    hayMas,
  } = useRegistros(detalle?.setspec ?? "", subcoleccion?.setspec ?? "");

  // Filtrado en memoria: sin consultas al backend.
  const subcoleccionesFiltradas = useMemo(
    () =>
      (detalle?.subcolecciones ?? []).filter((sub) =>
        coincide([sub.nombre, sub.setspec], busqueda),
      ),
    [detalle, busqueda],
  );

  const registrosFiltrados = useMemo(
    () =>
      estadoRegistros.tipo === "success"
        ? estadoRegistros.registros.filter((registro) =>
            coincide([registro.titulo, registro.internalId], busquedaRegistros),
          )
        : [],
    [estadoRegistros, busquedaRegistros],
  );

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-base-200 text-base-content">
      {/* ── Header ── */}
      <header className="flex shrink-0 flex-wrap items-center gap-4 border-b border-primary/20 px-6 pt-6 pb-4 lg:px-10">
        <Link
          href="/papiro/dashboard?s=colecciones"
          className="home btn btn-ghost btn-sm shrink-0 font-light text-base-content/60 hover:text-base-content"
        >
          <svg
            className="size-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
            />
          </svg>
          Volver a colecciones
        </Link>

        {detalle && (
          <h1 className="login min-w-0 truncate text-2xl">{detalle.nombre}</h1>
        )}
      </header>

      {/* ── Main ── */}
      {estadoDetalle.tipo === "loading" && (
        <div className="flex flex-1 justify-center py-16">
          <span className="loading loading-bars loading-xl"></span>
        </div>
      )}

      {estadoDetalle.tipo === "error" && (
        <main className="flex-1 px-6 py-6 lg:px-10">
          <p className="home py-6 text-sm font-light text-error">
            {estadoDetalle.message}
            {estadoDetalle.status > 0 ? ` (status ${estadoDetalle.status})` : null}
          </p>
        </main>
      )}

      {estadoDetalle.tipo === "success" && (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-8 overflow-y-auto px-6 py-6 lg:grid-cols-4 lg:overflow-hidden lg:px-10">
          {/* Columna izquierda: desplazamiento propio */}
          <aside className="flex min-h-0 flex-col gap-4 lg:col-span-1 lg:overflow-y-auto lg:border-r lg:border-primary/20 lg:pr-6">
            <h1 className="login text-2xl">
              Subcolecciones
              <span className="text-base-content/50">
                {" ("}
                {estadoDetalle.detalle.subcolecciones.length}
                {")"}
              </span>
            </h1>

            <label className="input input-primary w-full">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="size-4 opacity-50"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                />
              </svg>

              <input
                type="search"
                value={busqueda}
                onChange={(event) => setBusqueda(event.target.value)}
                placeholder="Buscar subcolección"
                aria-label="Buscar subcolección"
                className="home p-3 text-sm font-light"
              />
            </label>

            <nav className="-mx-2 flex flex-col">
              {subcoleccionesFiltradas.map((subcoleccionItem) => (
                <button
                  key={subcoleccionItem.internalId}
                  type="button"
                  onClick={() =>
                    seleccionarSubcoleccion(subcoleccionItem.internalId)
                  }
                  className={`home cursor-pointer rounded-sm border-b border-primary/20 px-2 py-2 text-left text-sm font-light transition-colors hover:bg-primary/5 ${
                    subcoleccionItem.internalId === subcoleccionId
                      ? "text-primary"
                      : "text-base-content/70 hover:text-base-content"
                  }`}
                >
                  {subcoleccionItem.nombre}
                </button>
              ))}

              {estadoDetalle.detalle.subcolecciones.length === 0 && (
                <p className="home px-2 py-2 text-sm font-light text-base-content/50">
                  Esta colección no tiene subcolecciones.
                </p>
              )}

              {estadoDetalle.detalle.subcolecciones.length > 0 &&
                subcoleccionesFiltradas.length === 0 && (
                  <p className="home px-2 py-2 text-sm font-light text-base-content/50">
                    Sin resultados para «{busqueda}».
                  </p>
                )}
            </nav>
          </aside>

          {/* Columna derecha */}
          <section className="flex min-w-0 flex-col gap-4 lg:col-span-3 lg:min-h-0 lg:overflow-y-auto">
            <h1 className="login text-2xl">
              Registros
              {subcoleccion && (
                <span className="text-base-content/50">
                  {" | "}
                  {subcoleccion.nombre}
                </span>
              )}
              {estadoRegistros.tipo === "success" && (
                <span className="text-base-content/50">
                  {" ("}
                  {estadoRegistros.registros.length}
                  {hayMas ? "+" : ""}
                  {")"}
                </span>
              )}
            </h1>

            <label className="input input-primary w-full">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="size-4 opacity-50"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                />
              </svg>

              <input
                type="search"
                value={busquedaRegistros}
                onChange={(event) => setBusquedaRegistros(event.target.value)}
                placeholder="Buscar registro"
                aria-label="Buscar registro"
                className="home p-3 text-sm font-light"
              />
            </label>

            {estadoRegistros.tipo === "idle" && (
              <p className="home py-6 text-sm font-light text-base-content/50">
                Selecciona una subcolección para ver sus registros.
              </p>
            )}

            {estadoRegistros.tipo === "loading" && (
              <div className="flex justify-center py-16">
                <span className="loading loading-bars loading-xl"></span>
              </div>
            )}

            {estadoRegistros.tipo === "error" && (
              <p className="home py-6 text-sm font-light text-error">
                {estadoRegistros.message}
                {estadoRegistros.status > 0
                  ? ` (status ${estadoRegistros.status})`
                  : null}
              </p>
            )}

            {estadoRegistros.tipo === "success" && (
              <div className="flex flex-col gap-4">
                {estadoRegistros.registros.length === 0 ? (
                  <p className="home py-6 text-sm font-light text-base-content/50">
                    Esta subcolección no tiene registros.
                  </p>
                ) : registrosFiltrados.length === 0 ? (
                  <p className="home py-6 text-sm font-light text-base-content/50">
                    Sin resultados para «{busquedaRegistros}».
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                    {registrosFiltrados.map((registro) => (
                      <TarjetaRegistro
                        key={registro.internalId}
                        registro={registro}
                        desde={rutaVistaColeccion(internalId, subcoleccionId)}
                        onActualizado={recargar}
                      />
                    ))}
                  </div>
                )}

                {/* Disponible aunque el filtro oculte lo ya cargado. */}
                {hayMas && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={cargarMas}
                      disabled={cargandoMas}
                      className="btn btn-outline btn-primary btn-sm home font-normal"
                    >
                      {cargandoMas ? (
                        <>
                          <span className="loading loading-spinner loading-xs"></span>
                          Cargando…
                        </>
                      ) : (
                        "Cargar más"
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
