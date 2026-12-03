import type { Item } from "./item";
import type {
  ActualizarContenidoEntrada,
  ActualizarItemEntrada,
  ActualizarItemResult,
} from "./actualizar-item";
import type {
  ActualizarEstadoEntrada,
  ActualizarEstadoResult,
} from "./actualizar-estado";
import type {
  EliminarItemEntrada,
  EliminarItemResult,
} from "./eliminar-item";
import type { ExportacionResult } from "./exportar-item";

export interface ItemResult {
  success: boolean;
  message: string;
  /** Código HTTP de la respuesta: la API no lo incluye en el body. */
  status: number;
  item: Item | null;
}

export interface ItemRepository {
  obtener(internalId: string): Promise<ItemResult>;
  actualizar(entrada: ActualizarItemEntrada): Promise<ActualizarItemResult>;
  actualizarContenido(
    entrada: ActualizarContenidoEntrada,
  ): Promise<ActualizarItemResult>;
  actualizarEstado(
    entrada: ActualizarEstadoEntrada,
  ): Promise<ActualizarEstadoResult>;
  eliminar(entrada: EliminarItemEntrada): Promise<EliminarItemResult>;
  /** ZIP con dc.xml y los binarios; bloqueado por la API si el item es pending. */
  exportar(internalId: string): Promise<ExportacionResult>;
}
