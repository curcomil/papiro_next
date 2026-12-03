"use client";

import Swal from "sweetalert2";

const CONFIRM_COLOR = "oklch(42% 0.09 330)";

interface Props {
  etiqueta: string;
  /** Clases del botón: el tamaño lo decide quien lo monta. */
  clase: string;
  tituloConfirmacion: string;
  /** Línea opcional bajo el título, para explicar el efecto. */
  mensaje?: string;
  botonConfirmar: string;
  /** Color del botón de confirmar; por defecto el acento del tema. */
  colorConfirmar?: string;
  /** Se dispara solo si el usuario confirma en el diálogo. */
  onConfirmar?: () => void | Promise<void>;
  /** Mientras la petición viaja, el botón se inhabilita. */
  cargando?: boolean;
}

/** Botón de cambio de estado con confirmación previa. */
export default function BotonCambiarEstado({
  etiqueta,
  clase,
  tituloConfirmacion,
  mensaje,
  botonConfirmar,
  colorConfirmar = CONFIRM_COLOR,
  onConfirmar,
  cargando,
}: Props) {
  const ejecutar = async () => {
    const { isConfirmed } = await Swal.fire({
      icon: "warning",
      title: tituloConfirmacion,
      text: mensaje,
      showCancelButton: true,
      confirmButtonText: botonConfirmar,
      cancelButtonText: "Cancelar",
      confirmButtonColor: colorConfirmar,
    });

    if (isConfirmed) await onConfirmar?.();
  };

  return (
    <button
      type="button"
      onClick={ejecutar}
      disabled={cargando}
      className={clase}
    >
      {cargando ? (
        <span className="loading loading-spinner loading-xs"></span>
      ) : (
        etiqueta
      )}
    </button>
  );
}
