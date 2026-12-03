/**
 * Paneles de trabajo de un item. Viven bajo `/dashboard` para heredar la
 * protección del middleware, igual que el dashboard. Los comparte el grid de
 * pendientes y el visor de items de una colección.
 */
const RUTA_BASE = "/papiro/dashboard";

/** Sección «Pendientes» del dashboard, de donde salen estos paneles. */
export const RUTA_PENDIENTES = `${RUTA_BASE}?s=pendientes`;

/**
 * `desde` es la URL a la que debe volver el panel. Se propaga como `from` para
 * que «Volver» regrese al origen real (el visor de una colección, por ejemplo)
 * en lugar de asumir pendientes.
 */
function conOrigen(ruta: string, desde?: string): string {
  return desde ? `${ruta}&from=${encodeURIComponent(desde)}` : ruta;
}

export function rutaClasificar(internalId: string, desde?: string): string {
  return conOrigen(
    `${RUTA_BASE}/clasificar?item=${encodeURIComponent(internalId)}`,
    desde,
  );
}

export function rutaArchivos(internalId: string, desde?: string): string {
  return conOrigen(
    `${RUTA_BASE}/archivos?item=${encodeURIComponent(internalId)}`,
    desde,
  );
}
