import type { ExportacionResult } from "../domain/exportar-item";
import type { ItemRepository } from "../domain/item-repository";

export interface ExportarItemUseCases {
  exportarItem(internalId: string): Promise<ExportacionResult>;
}

export function createExportarItemUseCases(
  repository: ItemRepository,
): ExportarItemUseCases {
  return {
    async exportarItem(internalId) {
      if (!internalId) {
        return {
          success: false,
          message: "Item no indicado",
          status: 0,
          contenido: null,
          nombre: "",
        };
      }
      return repository.exportar(internalId);
    },
  };
}
