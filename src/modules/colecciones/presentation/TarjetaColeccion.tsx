import Link from "next/link";
import type { Coleccion } from "../domain/coleccion";
import MiniaturaColeccion from "./MiniaturaColeccion";
import { rutaColeccion } from "./rutas";

interface Props {
  coleccion: Coleccion;
}

export default function TarjetaColeccion({ coleccion }: Props) {
  return (
    <Link
      href={rutaColeccion(coleccion.internalId)}
      className="card w-3/4 overflow-hidden border border-primary/20 bg-base-100 card-sm shadow-sm transition-all hover:border-primary/50 hover:shadow-md"
    >
      <MiniaturaColeccion
        miniatura={coleccion.miniatura}
        nombre={coleccion.nombre}
      />

      <div className="px-3 py-2">
        <p className="home truncate text-sm text-base-content">
          {coleccion.nombre}
        </p>
      </div>
    </Link>
  );
}
