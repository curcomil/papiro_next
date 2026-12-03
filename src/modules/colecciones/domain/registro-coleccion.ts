/** Un item de la subcolección, tal como lo devuelve `/items/<subcoleccion>`. */
export interface RegistroColeccion {
  internalId: string;
  /** Colección a la que pertenece: la piden las acciones de escritura. */
  coleccionInternalId: string;
  titulo: string;
  /** Ruta relativa de la portada, ya reescrita por la API. Vacía si no tiene. */
  portada: string;
  /** `pending`, `hidden` o `published`. */
  estado: string;
}
