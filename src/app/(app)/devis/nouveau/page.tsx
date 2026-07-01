import { prisma } from "@/lib/prisma";
import DevisForm from "@/components/DevisForm";

export default async function NouveauDevisPage({
  searchParams,
}: {
  searchParams: Promise<{ clientId?: string }>;
}) {
  const { clientId } = await searchParams;
  const clients = await prisma.client.findMany({ orderBy: { nom: "asc" } });

  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-lg font-semibold text-slate-900">Nouveau devis</h1>
      <DevisForm clients={clients} defaultClientId={clientId} />
    </div>
  );
}
