import type { RegistroColeccion } from "./registro-coleccion";

export interface PaginacionRegistros {
  hasMore: boolean;
  /** Cursor de la página siguiente; `null` cuando ya no hay más. */
  nextCursor: string | null;
}

export interface RegistrosResult {
  success: boolean;
  message: string;
  /** Código HTTP de la respuesta: la API no lo incluye en el body. */
  status: number;
  registros: RegistroColeccion[];
  paginacion: PaginacionRegistros;
}

export interface RegistrosRepository {
  listar(
    coleccionSetspec: string,
    subcoleccionSetspec: string,
    cursor?: string,
  ): Promise<RegistrosResult>;
}
