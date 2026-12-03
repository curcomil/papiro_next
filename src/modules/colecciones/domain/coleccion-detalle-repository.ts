import type { DetalleColeccion } from "./coleccion-detalle";

export interface ColeccionDetalleResult {
  success: boolean;
  message: string;
  /** Código HTTP de la respuesta: la API no lo incluye en el body. */
  status: number;
  detalle: DetalleColeccion | null;
}

export interface ColeccionDetalleRepository {
  obtener(internalId: string): Promise<ColeccionDetalleResult>;
}
