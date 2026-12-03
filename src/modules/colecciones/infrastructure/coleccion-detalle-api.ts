"use server";

// Server action porque el token vive en una cookie httpOnly que el cliente no
// puede leer, y porque la API está en otro origen (CORS).

import { cookies } from "next/headers";
import type { DetalleColeccion } from "../domain/coleccion-detalle";

const API_URL = process.env.API_URL ?? "http://127.0.0.1:5000";

interface SubcoleccionDto {
  internal_id?: string;
  name_subcollection?: string;
  setspec_subcollection?: string;
}

/** `getcollection` devuelve el documento completo de la colección. */
interface ColeccionDto {
  coleccion?: {
    internal_id?: string;
    name_collection?: string;
    setspec_collection?: string;
  };
  subcolecciones?: SubcoleccionDto[];
}

interface GetCollectionResponse {
  success: boolean;
  message?: string;
  data?: ColeccionDto;
}

export interface DetalleColeccionResponse {
  success: boolean;
  message: string;
  status: number;
  detalle: DetalleColeccion | null;
}

export async function getDetalleColeccion(
  internalId: string,
): Promise<DetalleColeccionResponse> {
  try {
    const token = (await cookies()).get("token")?.value;

    if (!token) {
      return {
        success: false,
        message: "No autenticado",
        status: 401,
        detalle: null,
      };
    }

    const response = await fetch(
      `${API_URL}/api/xmlibris/getcollection/${encodeURIComponent(internalId)}`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );

    const payload: GetCollectionResponse | null = await response
      .json()
      .catch(() => null);

    // El status viaja en el código HTTP de la respuesta, no en el body.
    const status = response.status;

    if (!response.ok || !payload?.success || !payload.data) {
      return {
        success: false,
        message: payload?.message ?? "No se pudo obtener la colección",
        status,
        detalle: null,
      };
    }

    const dto = payload.data;

    return {
      success: true,
      message: payload.message ?? "OK",
      status,
      detalle: {
        internalId: dto.coleccion?.internal_id ?? internalId,
        nombre: dto.coleccion?.name_collection ?? "Sin nombre",
        setspec: dto.coleccion?.setspec_collection ?? "",
        subcolecciones: (dto.subcolecciones ?? []).map((sub) => ({
          internalId: sub.internal_id ?? "",
          nombre: sub.name_subcollection ?? "Sin nombre",
          setspec: sub.setspec_subcollection ?? "",
        })),
      },
    };
  } catch {
    return {
      success: false,
      message: "No se pudo conectar con el servidor",
      status: 0,
      detalle: null,
    };
  }
}
