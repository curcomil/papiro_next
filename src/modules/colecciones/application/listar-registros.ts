import type {
  RegistrosRepository,
  RegistrosResult,
} from "../domain/registros-repository";

export interface RegistrosUseCases {
  listarRegistros(
    coleccionSetspec: string,
    subcoleccionSetspec: string,
    cursor?: string,
  ): Promise<RegistrosResult>;
}

export function createRegistrosUseCases(
  repository: RegistrosRepository,
): RegistrosUseCases {
  return {
    async listarRegistros(coleccionSetspec, subcoleccionSetspec, cursor) {
      if (!coleccionSetspec || !subcoleccionSetspec) {
        return {
          success: false,
          message: "Subcolección no indicada",
          status: 0,
          registros: [],
          paginacion: { hasMore: false, nextCursor: null },
        };
      }
      return repository.listar(coleccionSetspec, subcoleccionSetspec, cursor);
    },
  };
}
