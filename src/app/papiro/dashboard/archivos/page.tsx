import ArchivosPanel from "@/modules/items/presentation/ArchivosPanel";
import VolverPendientes from "@/modules/pendientes/presentation/VolverPendientes";

interface PageProps {
  searchParams: Promise<{ item?: string; from?: string }>;
}

export default async function ArchivosPage({ searchParams }: PageProps) {
  const { item, from } = await searchParams;

  return (
    <main className="min-h-screen bg-base-200 text-base-content">
      {item ? (
        <ArchivosPanel internalId={item} desde={from} />
      ) : (
        <div className="mx-auto w-full max-w-6xl px-6 py-10 lg:px-10">
          <VolverPendientes className="-ml-3 mb-4" desde={from} />
          <p className="home text-sm font-light text-error">
            La URL debe incluir el parámetro <code>item</code> con el
            internal_id del item.
          </p>
        </div>
      )}
    </main>
  );
}
