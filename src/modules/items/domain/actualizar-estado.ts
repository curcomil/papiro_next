import type { ActualizarItemResult } from "./actualizar-item";

export type EstadoItem = "pending" | "hidden" | "published";

export interface ActualizarEstadoEntrada {
  coleccionInternalId: string;
  internalId: string;
  estado: EstadoItem;
}

export type ActualizarEstadoResult = ActualizarItemResult;
