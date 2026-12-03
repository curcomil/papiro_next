import CollectionViewPanel from "@/modules/colecciones/presentation/CollectionViewPanel";

interface PageProps {
  searchParams: Promise<{ collection?: string }>;
}

export default async function CollectionViewPage({ searchParams }: PageProps) {
  const { collection } = await searchParams;

  if (!collection) {
    return (
      <main className="min-h-screen bg-base-200 px-10 py-10 text-base-content">
        <p className="home text-sm font-light text-error">
          La URL debe incluir el parámetro <code>collection</code> con el
          internal_id de la colección.
        </p>
      </main>
    );
  }

  return <CollectionViewPanel internalId={collection} />;
}
