/**
 * Normaliza para comparar: sin acentos, en minúsculas y sin espacios en los
 * extremos. El rango `\u0300-\u036f` cubre los diacríticos que deja `NFD`.
 */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * `true` si alguno de los valores contiene la consulta. Una consulta vacía
 * coincide con todo, que es lo que se espera de una búsqueda sin escribir.
 */
export function coincide(
  valores: readonly (string | undefined)[],
  consulta: string,
): boolean {
  const buscado = normalizar(consulta);
  if (!buscado) return true;

  return valores.some(
    (valor) => Boolean(valor) && normalizar(valor as string).includes(buscado),
  );
}
