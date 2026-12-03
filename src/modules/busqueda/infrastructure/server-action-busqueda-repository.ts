import type { BusquedaRepository } from "../domain/busqueda-repository";
import { buscarAvanzada, buscarGeneral } from "./busqueda-api";

export function createBusquedaRepository(): BusquedaRepository {
  return {
    general: (consulta) => buscarGeneral(consulta),
    avanzada: (consulta) => buscarAvanzada(consulta),
  };
}
