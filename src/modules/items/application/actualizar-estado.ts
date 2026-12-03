import type {
  ActualizarEstadoEntrada,
  ActualizarEstadoResult,
} from "../domain/actualizar-estado";
import type { ItemRepository } from "../domain/item-repository";

export interface ActualizarEstadoUseCases {
  actualizarEstado(
    entrada: ActualizarEstadoEntrada,
  ): Promise<ActualizarEstadoResult>;
}

export function createActualizarEstadoUseCases(
  repository: ItemRepository,
): ActualizarEstadoUseCases {
  return {
    async actualizarEstado(entrada) {
      if (!entrada.coleccionInternalId || !entrada.internalId) {
        return { success: false, message: "Item no indicado" };
      }
      return repository.actualizarEstado(entrada);
    },
  };
}
