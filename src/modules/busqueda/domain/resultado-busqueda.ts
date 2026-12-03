/** Un item devuelto por el buscador (proyección de tarjeta, sin `content`). */
export interface ResultadoBusqueda {
  internalId: string;
  coleccionInternalId: string;
  titulo: string;
  autor: string;
  /** `metadata.clasificacion_local`; puede venir vacío. */
  clasificacionLocal: string;
  portada: string;
  estado: string;
  /**
   * `true` si el usuario del token puede editar el item (admin, o la colección
   * está entre sus asignadas). Sin token llega siempre `false`.
   */
  permisos: boolean;
}

/** Un valor de faceta y cuántos items lo tienen. */
export interface FacetaValor {
  /** Valor por el que se filtra (`f_<campo>`). */
  valor: string;
  /** Texto legible; solo lo traen colección y subcolección. */
  label?: string;
  n: number;
}

export type Facetas = Record<string, FacetaValor[]>;

export interface PaginacionBusqueda {
  hasMore: boolean;
  nextCursor: string | null;
}

export interface BusquedaResult {
  success: boolean;
  message: string;
  /** Código HTTP de la respuesta: la API no lo incluye en el body. */
  status: number;
  resultados: ResultadoBusqueda[];
  /** Total de coincidencias, no solo las de la página. */
  total: number;
  /** Vacío en la búsqueda avanzada: solo el buscador general calcula facetas. */
  facetas: Facetas;
  paginacion: PaginacionBusqueda;
}
