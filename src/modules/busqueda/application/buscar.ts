import type {
  BusquedaRepository,
  ConsultaAvanzada,
  ConsultaGeneral,
} from "../domain/busqueda-repository";
import type { BusquedaResult } from "../domain/resultado-busqueda";

const MINIMO_TERMINO = 2;

const TERMINO_CORTO = `El término de búsqueda debe tener al menos ${MINIMO_TERMINO} caracteres`;

function fallo(message: string, status: number): BusquedaResult {
  return {
    success: false,
    message,
    status,
    resultados: [],
    total: 0,
    facetas: {},
    paginacion: { hasMore: false, nextCursor: null },
  };
}

export interface BusquedaUseCases {
  buscarGeneral(consulta: ConsultaGeneral): Promise<BusquedaResult>;
  buscarAvanzada(consulta: ConsultaAvanzada): Promise<BusquedaResult>;
}

export function createBusquedaUseCases(
  repository: BusquedaRepository,
): BusquedaUseCases {
  return {
    async buscarGeneral(consulta) {
      // Se valida aquí para no gastar una petición en un 400 previsible.
      if (consulta.termino.trim().length < MINIMO_TERMINO) {
        return fallo(TERMINO_CORTO, 400);
      }
      return repository.general(consulta);
    },

    async buscarAvanzada(consulta) {
      if (!consulta.valor.trim()) {
        return fallo("Escribe el valor exacto a buscar", 400);
      }
      return repository.avanzada(consulta);
    },
  };
}
