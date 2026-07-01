import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ClientForm from "@/components/ClientForm";
import DeleteClientButton from "@/components/DeleteClientButton";
import StatusBadge from "@/components/StatusBadge";

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const client = await prisma.client.findUnique({
    where: { id },
    include: {
      devis: { orderBy: { dateCreation: "desc" }, include: { lignes: true } },
    },
  });

  if (!client) notFound();

  return (
    <div className="space-y-8">
      <div>
        <Link href="/clients" className="text-sm text-slate-500 hover:text-slate-800">
          ← Retour aux clients
        </Link>
      </div>

      <section className="max-w-xl space-y-4">
        <h1 className="text-lg font-semibold text-slate-900">
          {client.prenom} {client.nom}
        </h1>
        <ClientForm client={client} />
        <DeleteClientButton clientId={client.id} />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Devis ({client.devis.length})
          </h2>
          <Link
            href={`/devis/nouveau?clientId=${client.id}`}
            className="rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            + Nouveau devis
          </Link>
        </div>

        <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {client.devis.length === 0 && (
            <p className="px-4 py-6 text-center text-sm text-slate-500">
              Aucun devis pour ce client.
            </p>
          )}
          {client.devis.map((devis) => (
            <Link
              key={devis.id}
              href={`/devis/${devis.id}`}
              className="flex items-center justify-between px-4 py-3 hover:bg-slate-50"
            >
              <div>
                <p className="font-medium text-slate-900">{devis.numero}</p>
                <p className="text-sm text-slate-500">
                  {devis.appareilMarque} {devis.appareilModele} —{" "}
                  {new Date(devis.dateCreation).toLocaleDateString("fr-FR")}
                </p>
              </div>
              <StatusBadge statut={devis.statut} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
