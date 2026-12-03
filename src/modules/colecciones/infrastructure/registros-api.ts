"use server";

// Server action porque el token vive en una cookie httpOnly que el cliente no
// puede leer, y porque la API está en otro origen (CORS).

import { cookies } from "next/headers";
import type { RegistroColeccion } from "../domain/registro-coleccion";
import type { PaginacionRegistros } from "../domain/registros-repository";

const API_URL = process.env.API_URL ?? "http://127.0.0.1:5000";
const SIN_TITULO = "Sin título";

interface ItemDto {
  internal_id?: string;
  status?: string;
  metadata?: Record<string, unknown>;
  parents?: { coleccion?: { internal_id?: string } };
}

interface GetItemsResponse {
  success: boolean;
  message?: string;
  data?: ItemDto[];
  pagination?: {
    limit?: number;
    returned?: number;
    has_more?: boolean;
    next_cursor?: string | null;
  };
}

export interface RegistrosResponse {
  success: boolean;
  message: string;
  status: number;
  registros: RegistroColeccion[];
  paginacion: PaginacionRegistros;
}

const SIN_PAGINACION: PaginacionRegistros = {
  hasMore: false,
  nextCursor: null,
};

/** `metadata.titulo` puede llegar como lista si el schema lo declara múltiple. */
function tituloDe(metadata: Record<string, unknown> | undefined): string {
  const valor = metadata?.titulo;

  if (Array.isArray(valor)) {
    const textos = valor.filter(
      (texto): texto is string => typeof texto === "string" && texto.trim() !== "",
    );
    return textos.length > 0 ? textos.join(", ") : SIN_TITULO;
  }

  if (typeof valor === "string" && valor.trim() !== "") return valor;

  return SIN_TITULO;
}

function portadaDe(metadata: Record<string, unknown> | undefined): string {
  const valor = metadata?.portada;
  return typeof valor === "string" ? valor : "";
}

export async function getRegistros(
  coleccionSetspec: string,
  subcoleccionSetspec: string,
  cursor?: string,
): Promise<RegistrosResponse> {
  try {
    const token = (await cookies()).get("token")?.value;

    if (!token) {
      return {
        success: false,
        message: "No autenticado",
        status: 401,
        registros: [],
        paginacion: SIN_PAGINACION,
      };
    }

    // La ruta recibe los setspecs; el controller los resuelve a internal_id.
    const consulta = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
    const ruta = `${API_URL}/api/xmlibris/${encodeURIComponent(
      coleccionSetspec,
    )}/items/${encodeURIComponent(subcoleccionSetspec)}${consulta}`;

    const response = await fetch(ruta, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    const payload: GetItemsResponse | null = await response
      .json()
      .catch(() => null);

    // El status viaja en el código HTTP de la respuesta, no en el body.
    const status = response.status;

    if (!response.ok || !payload?.success) {
      return {
        success: false,
        message: payload?.message ?? "No se pudieron obtener los registros",
        status,
        registros: [],
        paginacion: SIN_PAGINACION,
      };
    }

    return {
      success: true,
      message: payload.message ?? "OK",
      status,
      registros: (payload.data ?? []).map((item) => ({
        internalId: item.internal_id ?? "",
        coleccionInternalId: item.parents?.coleccion?.internal_id ?? "",
        titulo: tituloDe(item.metadata),
        portada: portadaDe(item.metadata),
        estado: item.status ?? "",
      })),
      paginacion: {
        hasMore: payload.pagination?.has_more ?? false,
        nextCursor: payload.pagination?.next_cursor ?? null,
      },
    };
  } catch {
    return {
      success: false,
      message: "No se pudo conectar con el servidor",
      status: 0,
      registros: [],
      paginacion: SIN_PAGINACION,
    };
  }
}
