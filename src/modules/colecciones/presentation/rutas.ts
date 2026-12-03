/**
 * Vista de una colección. Cuelga de `/dashboard` para heredar la protección
 * del middleware, igual que los paneles de un item.
 */
const RUTA_BASE = "/papiro/dashboard/collection_view";

export function rutaColeccion(internalId: string): string {
  return `${RUTA_BASE}?collection=${encodeURIComponent(internalId)}`;
}

/** Vista de la colección con su subcolección activa, para usar como origen. */
export function rutaVistaColeccion(
  internalId: string,
  subcoleccionId: string,
): string {
  const base = rutaColeccion(internalId);
  return subcoleccionId
    ? `${base}&sub=${encodeURIComponent(subcoleccionId)}`
    : base;
}
