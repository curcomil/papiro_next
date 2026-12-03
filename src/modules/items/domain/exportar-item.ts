/** Base64 del ZIP de exportación: viaja serializable entre server y cliente. */
export interface ExportacionResult {
  success: boolean;
  /** Mensaje de la API en los fallos (403 de pendiente, 404 sin carpeta…). */
  message: string;
  /** Código HTTP de la respuesta: la API no lo incluye en el body. */
  status: number;
  /** Contenido del ZIP en base64; `null` si la exportación falló. */
  contenido: string | null;
  /** Nombre del archivo, para el `download`. */
  nombre: string;
}
