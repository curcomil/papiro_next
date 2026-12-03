"use client";

import { useEffect, useMemo, useState } from "react";
import type { CampoAvanzado } from "../domain/busqueda-repository";
import type { Facetas, ResultadoBusqueda } from "../domain/resultado-busqueda";
import ModalResultado from "./ModalResultado";
import TarjetaResultado from "./TarjetaResultado";
import { useBusqueda } from "./use-busqueda";
import { useBusquedaParam } from "./use-busqueda-param";

const CAMPOS: { valor: CampoAvanzado; etiqueta: string }[] = [
  { valor: "internal_id", etiqueta: "ID" },
  { valor: "titulo", etiqueta: "Título" },
  { valor: "autor", etiqueta: "Autor" },
];

/** Filtros estructurales por internal_id; los únicos que acepta la avanzada. */
const FILTROS_ESTRUCTURALES = new Set(["coleccion", "subcoleccion"]);

const LUPA = (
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
);

export default function BusquedaPanel() {
  const [url, escribir] = useBusquedaParam();
  const [borrador, setBorrador] = useState(url.termino);
  /** Resultado cuyo modal informativo está abierto. */
  const [abierto, setAbierto] = useState<ResultadoBusqueda | null>(null);

  const {
    estado,
    buscando,
    buscarGeneral,
    buscarAvanzada,
    cargarMas,
    cargandoMas,
    hayMas,
    recargar,
  } = useBusqueda();

  const esGeneral = url.modo === "general";

  // El borrador sigue a la URL cuando ésta cambia por navegación o recarga.
  useEffect(() => {
    setBorrador(url.termino);
  }, [url.termino]);

  // Clave estable de los filtros para no repetir la búsqueda en cada render.
  const claveFiltros = useMemo(
    () =>
      Object.keys(url.filtros)
        .sort()
        .map((campo) => `${campo}=${url.filtros[campo]}`)
        .join("&"),
    [url.filtros],
  );

  // La URL es la que dispara: recarga, atrás/adelante y cambios de modo.
  useEffect(() => {
    if (!url.termino.trim()) return;

    if (url.modo === "general") {
      void buscarGeneral({
        termino: url.termino,
        match: "contiene",
        filtros: url.filtros,
      });
    } else {
      // La avanzada solo aplica los filtros estructurales.
      void buscarAvanzada({
        campo: url.campo,
        valor: url.termino,
        filtros: Object.fromEntries(
          Object.entries(url.filtros).filter(([campo]) =>
            FILTROS_ESTRUCTURALES.has(campo),
          ),
        ),
      });
    }
    // `claveFiltros` resume `url.filtros`, que no es estable por identidad.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url.modo, url.termino, url.campo, claveFiltros, buscarGeneral, buscarAvanzada]);

  /** Regreso desde un panel de item: reconstruye esta misma búsqueda. */
  const desde = useMemo(() => {
    const params = new URLSearchParams({ s: "busqueda", m: url.modo });
    if (url.termino) params.set("q", url.termino);
    if (url.modo === "especifica") params.set("c", url.campo);
    for (const [campo, valor] of Object.entries(url.filtros)) {
      params.set(`f_${campo}`, valor);
    }
    return `/papiro/dashboard?${params.toString()}`;
  }, [url]);

  const buscar = () => {
    const termino = borrador.trim();
    if (!termino) return;

    escribir({
      modo: url.modo,
      termino,
      campo: url.campo,
      filtros: {},
    });
  };

  const alternarFiltro = (faceta: string, valor: string) => {
    const siguientes = { ...url.filtros };
    if (siguientes[faceta] === valor) delete siguientes[faceta];
    else siguientes[faceta] = valor;

    escribir({ ...url, filtros: siguientes });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* ── Buscador: pestañas + input, separado de los filtros ── */}
      <div className="flex flex-col gap-3">
        <div role="tablist" className="tabs tabs-box w-fit">
          <button
            type="button"
            role="tab"
            aria-selected={esGeneral}
            onClick={() => escribir({ ...url, modo: "general", filtros: {} })}
            className={`tab home text-sm font-normal ${
              esGeneral ? "tab-active" : ""
            }`}
          >
            Búsqueda general
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!esGeneral}
            onClick={() =>
              escribir({ ...url, modo: "especifica", filtros: {} })
            }
            className={`tab home text-sm font-normal ${
              esGeneral ? "" : "tab-active"
            }`}
          >
            Búsqueda específica
          </button>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            buscar();
          }}
          className="flex flex-col gap-2"
        >
          <div className="join w-full">
            <label className="input input-primary join-item min-w-0 flex-1">
              {LUPA}
              <input
                type="search"
                value={borrador}
                onChange={(event) => setBorrador(event.target.value)}
                placeholder={
                  esGeneral
                    ? "Buscar en todos los registros"
                    : "Término exacto a buscar"
                }
                aria-label={
                  esGeneral ? "Búsqueda general" : "Búsqueda específica"
                }
                className="home p-3 text-sm font-light"
              />
            </label>

            <button
              type="submit"
              disabled={buscando}
              className="btn btn-primary join-item home font-normal"
            >
              {buscando ? (
                <span className="loading loading-spinner loading-xs"></span>
              ) : (
                "Buscar"
              )}
            </button>
          </div>

          {!esGeneral && (
            <div className="flex flex-wrap items-center gap-3">
              <div className="join" aria-label="Campo de búsqueda">
                {CAMPOS.map(({ valor: opcion, etiqueta }) => (
                  <input
                    key={opcion}
                    type="radio"
                    name="campo-busqueda"
                    className="btn join-item home font-normal"
                    aria-label={etiqueta}
                    checked={url.campo === opcion}
                    onChange={() => escribir({ ...url, campo: opcion })}
                  />
                ))}
              </div>

              <p className="home text-xs font-light text-base-content/50">
                Solo coincidencias exactas: respeta mayúsculas, acentos y
                caracteres especiales.
              </p>
            </div>
          )}
        </form>
      </div>

      {/* ── Filtros: solo existen después de la llamada ── */}
      {estado.tipo === "success" && Object.keys(estado.facetas).length > 0 && (
        <Facetas
          facetas={estado.facetas}
          activos={url.filtros}
          onAlternar={alternarFiltro}
        />
      )}

      {/* ── Resultados ── */}
      <Resultados
        estado={estado}
        buscando={buscando}
        hayMas={hayMas}
        cargandoMas={cargandoMas}
        onCargarMas={cargarMas}
        onAbrir={setAbierto}
        desde={desde}
        onActualizado={recargar}
      />

      {abierto && (
        <ModalResultado
          resultado={abierto}
          onCerrar={() => setAbierto(null)}
        />
      )}
    </div>
  );
}

interface FacetasProps {
  facetas: Facetas;
  activos: Record<string, string>;
  onAlternar: (faceta: string, valor: string) => void;
}

/**
 * Facetas estructurales: salen de `parents`, no del schema. La API les da el
 * texto legible en `label` y el filtro viaja por `internal_id` en `valor`.
 * Se muestran siempre que existan, aunque tengan un solo valor.
 */
const FACETAS_ESTRUCTURALES = new Set(["coleccion", "subcoleccion"]);

/** Estas van primero; el resto conserva el orden con que llegan. */
const ORDEN_FACETAS = ["coleccion", "subcoleccion"];

/** `tipo_de_objeto` → «Tipo de objeto». */
function etiquetaDeFaceta(nombre: string): string {
  const texto = nombre.split("_").join(" ");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** A partir de aquí, «Subcolección» se muestra con despliegue. */
const MAXIMO_SUBCOLECCIONES = 10;

function Facetas({ facetas, activos, onAlternar }: FacetasProps) {
  const [subcoleccionesAbiertas, setSubcoleccionesAbiertas] = useState(false);

  // Una faceta con un solo valor no da nada que elegir: no se muestra.
  // Colección y subcolección siempre, aunque tengan una sola opción.
  const entradas = Object.entries(facetas)
    .filter(
      ([nombre, valores]) =>
        valores.length > 1 || FACETAS_ESTRUCTURALES.has(nombre),
    )
    .sort(([a], [b]) => {
      const posicionA = ORDEN_FACETAS.indexOf(a);
      const posicionB = ORDEN_FACETAS.indexOf(b);

      if (posicionA === -1 && posicionB === -1) return 0;
      if (posicionA === -1) return 1;
      if (posicionB === -1) return -1;
      return posicionA - posicionB;
    });

  if (entradas.length === 0) return null;

  return (
    <div className="collapse collapse-arrow border border-primary/20 bg-base-100">
      <input type="checkbox" aria-label="Mostrar filtros" />

      <div className="collapse-title home text-base font-normal text-base-content">
        Filtros
      </div>

      <div className="collapse-content flex flex-col gap-3">
        {entradas.map(([nombre, valores]) => {
          const desplegable =
            nombre === "subcoleccion" && valores.length > MAXIMO_SUBCOLECCIONES;

          const visibles =
            desplegable && !subcoleccionesAbiertas
              ? valores.slice(0, MAXIMO_SUBCOLECCIONES)
              : valores;

          return (
            <div key={nombre} className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="home text-xs font-normal tracking-widest text-base-content/50 uppercase">
                  {etiquetaDeFaceta(nombre)}
                </p>

                {desplegable && (
                  <button
                    type="button"
                    onClick={() => setSubcoleccionesAbiertas((v) => !v)}
                    aria-expanded={subcoleccionesAbiertas}
                    aria-label={
                      subcoleccionesAbiertas
                        ? "Contraer subcolecciones"
                        : "Desplegar subcolecciones"
                    }
                    className="btn btn-ghost btn-xs home gap-1 font-normal normal-case text-base-content/50"
                  >
                    ({valores.length})
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className={`size-3 transition-transform ${
                        subcoleccionesAbiertas ? "rotate-180" : ""
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                      />
                    </svg>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {visibles.map(({ valor, label, n }) => (
                  <button
                    key={valor}
                    type="button"
                    // El filtro viaja por internal_id; el label solo se pinta.
                    onClick={() => onAlternar(nombre, valor)}
                    title={label ?? valor}
                    className={`btn btn-xs home font-normal ${
                      activos[nombre] === valor
                        ? "btn-primary"
                        : "btn-outline btn-primary"
                    }`}
                  >
                    {label ?? valor} ({n})
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface ResultadosProps {
  estado: ReturnType<typeof useBusqueda>["estado"];
  buscando: boolean;
  hayMas: boolean;
  cargandoMas: boolean;
  onCargarMas: () => void;
  onAbrir: (resultado: ResultadoBusqueda) => void;
  /** URL del buscador, para el `?from=` de los paneles de item. */
  desde: string;
  /** Repite la búsqueda tras borrar o publicar un resultado. */
  onActualizado: () => void;
}

function Resultados({
  estado,
  buscando,
  hayMas,
  cargandoMas,
  onCargarMas,
  onAbrir,
  desde,
  onActualizado,
}: ResultadosProps) {
  if (estado.tipo === "idle") {
    // Primera búsqueda: todavía no hay nada que atenuar.
    if (buscando) {
      return (
        <div className="flex justify-center py-16">
          <span className="loading loading-bars loading-xl"></span>
        </div>
      );
    }

    return (
      <p className="home py-6 text-sm font-light text-base-content/50">
        Escribe un término y pulsa Buscar.
      </p>
    );
  }

  if (estado.tipo === "error") {
    return (
      <p className="home py-6 text-sm font-light text-error">
        {estado.message}
        {estado.status > 0 ? ` (status ${estado.status})` : null}
      </p>
    );
  }

  return (
    <div
      // Mientras llega la siguiente búsqueda se atenúa la lista anterior en vez
      // de vaciarla, para que la página no salte.
      aria-busy={buscando}
      className={`flex flex-col gap-4 transition-opacity ${
        buscando ? "pointer-events-none opacity-60" : ""
      }`}
    >
      <p className="home text-sm font-light text-base-content/60">
        {estado.total === 1
          ? "1 coincidencia"
          : `${estado.total.toLocaleString("es-MX")} coincidencias`}
      </p>

      {estado.resultados.length === 0 ? (
        <p className="home py-6 text-sm font-light text-base-content/50">
          No hay registros que coincidan.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {estado.resultados.map((resultado) => (
            <TarjetaResultado
              key={resultado.internalId}
              resultado={resultado}
              desde={desde}
              onActualizado={onActualizado}
              onAbrir={() => onAbrir(resultado)}
            />
          ))}
        </div>
      )}

      {hayMas && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={onCargarMas}
            disabled={cargandoMas || buscando}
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
  );
}
