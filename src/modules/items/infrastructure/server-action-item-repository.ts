import type { ItemRepository } from "../domain/item-repository";
import {
  actualizarContenido,
  actualizarEstado,
  actualizarItem,
  eliminarItem,
  exportarItem,
  getItem,
} from "./item-api";

export function createItemRepository(): ItemRepository {
  return {
    obtener: (internalId) => getItem(internalId),
    actualizar: (entrada) => actualizarItem(entrada),
    actualizarContenido: (entrada) => actualizarContenido(entrada),
    actualizarEstado: (entrada) => actualizarEstado(entrada),
    eliminar: (entrada) => eliminarItem(entrada),
    exportar: (internalId) => exportarItem(internalId),
  };
}
