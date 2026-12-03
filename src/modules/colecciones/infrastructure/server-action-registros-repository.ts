import type { RegistrosRepository } from "../domain/registros-repository";
import { getRegistros } from "./registros-api";

export function createRegistrosRepository(): RegistrosRepository {
  return {
    listar: (coleccionSetspec, subcoleccionSetspec, cursor) =>
      getRegistros(coleccionSetspec, subcoleccionSetspec, cursor),
  };
}
