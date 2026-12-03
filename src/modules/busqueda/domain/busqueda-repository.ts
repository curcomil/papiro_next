import type { BusquedaResult } from "./resultado-busqueda";

export type MatchBusqueda = "contiene" | "prefijo";

/** Campos que acepta `/advancedsearch`; la comparación es literal. */
export type CampoAvanzado = "internal_id" | "titulo" | "autor";

export interface ConsultaGeneral {
  termino: string;
  match: MatchBusqueda;
  /** `{ campo: valor }` → viaja como `f_<campo>=<valor>`. */
  filtros: Record<string, string>;
  cursor?: string;
}

export interface ConsultaAvanzada {
  campo: CampoAvanzado;
  valor: string;
  /** Aquí solo aplican los estructurales (`coleccion`, `subcoleccion`). */
  filtros: Record<string, string>;
  cursor?: string;
}

export interface BusquedaRepository {
  general(consulta: ConsultaGeneral): Promise<BusquedaResult>;
  avanzada(consulta: ConsultaAvanzada): Promise<BusquedaResult>;
}
