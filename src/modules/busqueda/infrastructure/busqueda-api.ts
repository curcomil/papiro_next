"use server";

// Server action: la API vive en otro origen y así la URL interna no se expone.
// `/search` y `/advancedsearch` son públicas, pero aceptan el token de forma
// opcional (`jwt_required(optional=True)`): con él, cada item trae `permisos`
// según las colecciones asignadas al usuario.

import { cookies } from "next/headers";
import type {
  BusquedaResult,
  Facetas,
  ResultadoBusqueda,
} from "../domain/resultado-busqueda";
import type {
  ConsultaAvanzada,
  ConsultaGeneral,
} from "../domain/busqueda-repository";

const API_URL = process.env.API_URL ?? "http://127.0.0.1:5000";

const SIN_PAGINACION = { hasMore: false, nextCursor: null };

interface ItemDto {
  internal_id?: string;
  status?: string;
  /** Lo calcula la API a partir del token: sin token siempre es `false`. */
  permisos?: boolean;
  metadata?: Record<string, unknown>;
  parents?: { coleccion?: { internal_id?: string } };
}

interface FacetaDto {
  valor?: unknown;
  /** Solo en colección y subcolección: el texto legible del internal_id. */
  label?: unknown;
  n?: number;
}

interface SearchResponse {
  success: boolean;
  message?: string;
  data?: ItemDto[];
  pagination?: { has_more?: boolean; next_cursor?: string | null };
  totales?: { coincidencias?: number };
  facetas?: Record<string, FacetaDto[]>;
}

/**
 * El token viaja desde la cookie httpOnly. Sin él la búsqueda funciona igual,
 * pero todos los items vuelven con `permisos: false`.
 */
async function cabeceras(): Promise<HeadersInit> {
  const token = (await cookies()).get("token")?.value;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function textoDe(valor: unknown): string {
  return typeof valor === "string" ? valor : "";
}

function tituloDe(metadata: Record<string, unknown> | undefined): string {
  const valor = metadata?.titulo;
  if (Array.isArray(valor)) {
    return valor.filter((v): v is string => typeof v === "string").join(", ");
  }
  return textoDe(valor);
}

function autorDe(metadata: Record<string, unknown> | undefined): string {
  const valor = metadata?.autor;
  if (Array.isArray(valor)) {
    return valor.filter((v): v is string => typeof v === "string").join(", ");
  }
  return textoDe(valor);
}

function clasificacionDe(metadata: Record<string, unknown> | undefined): string {
  const valor = metadata?.clasificacion_local;
  if (Array.isArray(valor)) {
    return valor.filter((v): v is string => typeof v === "string").join(", ");
  }
  return textoDe(valor);
}

function mapear(payload: SearchResponse, status: number): BusquedaResult {
  const resultados: ResultadoBusqueda[] = (payload.data ?? []).map((item) => ({
    internalId: item.internal_id ?? "",
    coleccionInternalId: item.parents?.coleccion?.internal_id ?? "",
    titulo: tituloDe(item.metadata) || "Sin título",
    autor: autorDe(item.metadata),
    clasificacionLocal: clasificacionDe(item.metadata),
    portada: textoDe(item.metadata?.portada),
    estado: item.status ?? "",
    permisos: item.permisos === true,
  }));

  const facetas: Facetas = {};
  for (const [campo, valores] of Object.entries(payload.facetas ?? {})) {
    facetas[campo] = (valores ?? []).map((faceta) => {
      const label = textoDe(faceta.label);
      return {
        valor: String(faceta.valor ?? ""),
        ...(label ? { label } : {}),
        n: faceta.n ?? 0,
      };
    });
  }

  return {
    success: true,
    message: payload.message ?? "OK",
    status,
    resultados,
    total: payload.totales?.coincidencias ?? resultados.length,
    facetas,
    paginacion: {
      hasMore: payload.pagination?.has_more ?? false,
      nextCursor: payload.pagination?.next_cursor ?? null,
    },
  };
}

function errorDe(payload: SearchResponse | null, status: number) {
  return {
    success: false,
    message: payload?.message ?? "No se pudo completar la búsqueda",
    status,
    resultados: [],
    total: 0,
    facetas: {},
    paginacion: SIN_PAGINACION,
  } satisfies BusquedaResult;
}

/** Añade los `f_<campo>` a la query; los filtros son comunes a ambos endpoints. */
function agregarFiltros(params: URLSearchParams, filtros: Record<string, string>) {
  for (const [campo, valor] of Object.entries(filtros)) {
    if (valor) params.set(`f_${campo}`, valor);
  }
}

export async function buscarGeneral(
  consulta: ConsultaGeneral,
): Promise<BusquedaResult> {
  try {
    const params = new URLSearchParams({
      q: consulta.termino,
      match: consulta.match,
    });

    // Las facetas son lo más caro de la consulta: solo en la primera página.
    if (!consulta.cursor) params.set("agrupar", "true");
    if (consulta.cursor) params.set("cursor", consulta.cursor);

    agregarFiltros(params, consulta.filtros);

    const response = await fetch(
      `${API_URL}/api/xmlibris/search?${params.toString()}`,
      { method: "GET", headers: await cabeceras(), cache: "no-store" },
    );

    const payload: SearchResponse | null = await response
      .json()
      .catch(() => null);

    // El status viaja en el código HTTP de la respuesta, no en el body.
    const status = response.status;

    if (!response.ok || !payload?.success) return errorDe(payload, status);

    return mapear(payload, status);
  } catch {
    return errorDe(null, 0);
  }
}

export async function buscarAvanzada(
  consulta: ConsultaAvanzada,
): Promise<BusquedaResult> {
  try {
    const params = new URLSearchParams({ [consulta.campo]: consulta.valor });
    if (consulta.cursor) params.set("cursor", consulta.cursor);

    // Solo coleccion/subcoleccion: esta búsqueda no acepta facetas de metadata.
    agregarFiltros(params, consulta.filtros);

    const response = await fetch(
      `${API_URL}/api/xmlibris/advancedsearch?${params.toString()}`,
      { method: "GET", headers: await cabeceras(), cache: "no-store" },
    );

    const payload: SearchResponse | null = await response
      .json()
      .catch(() => null);

    const status = response.status;

    if (!response.ok || !payload?.success) return errorDe(payload, status);

    // La avanzada no devuelve facetas; `mapear` deja el objeto vacío.
    return mapear(payload, status);
  } catch {
    return errorDe(null, 0);
  }
}
