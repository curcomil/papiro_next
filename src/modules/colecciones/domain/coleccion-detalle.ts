export interface SubcoleccionDetalle {
  internalId: string;
  nombre: string;
  setspec: string;
}

/** Detalle de una colección: lo que necesita su vista. */
export interface DetalleColeccion {
  internalId: string;
  nombre: string;
  /** Setspec de la colección: lo piden las rutas de items. */
  setspec: string;
  subcolecciones: SubcoleccionDetalle[];
}
