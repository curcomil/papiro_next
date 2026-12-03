import type { ColeccionDetalleRepository } from "../domain/coleccion-detalle-repository";
import { getDetalleColeccion } from "./coleccion-detalle-api";

export function createColeccionDetalleRepository(): ColeccionDetalleRepository {
  return {
    obtener: (internalId) => getDetalleColeccion(internalId),
  };
}
