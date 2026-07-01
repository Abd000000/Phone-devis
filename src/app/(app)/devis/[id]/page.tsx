import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import DevisForm from "@/components/DevisForm";
import StatusSelect from "@/components/StatusSelect";
import DeleteDevisButton from "@/components/DeleteDevisButton";
import { duplicateDevis } from "@/app/actions/devis";
import { STATUT_LABELS } from "@/lib/validation";

export default async function DevisDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [devis, clients] = await Promise.all([
    prisma.devis.findUnique({
      where: { id },
      include: {
        client: true,
        lignes: true,
        statusHistory: { orderBy: { changedAt: "asc" } },
      },
    }),
    prisma.client.findMany({ orderBy: { nom: "asc" } }),
  ]);

  if (!devis) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/devis" className="text-sm text-slate-500 hover:text-slate-800">
          ← Retour aux devis
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">{devis.numero}</h1>
          <Link
            href={`/clients/${devis.client.id}`}
            className="text-sm text-blue-600 hover:underline"
          >
            {devis.client.prenom} {devis.client.nom}
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusSelect devisId={devis.id} statut={devis.statut} />
          <a
            href={`/devis/${devis.id}/pdf`}
            target="_blank"
            rel="noreferrer"
            className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Imprimer
          </a>
          <a
            href={`/devis/${devis.id}/pdf?download=1`}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Télécharger le PDF
          </a>
          <form action={duplicateDevis.bind(null, devis.id)}>
            <button
              type="submit"
              className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Dupliquer
            </button>
          </form>
          <DeleteDevisButton devisId={devis.id} />
        </div>
      </div>

      {devis.statusHistory.length > 1 && (
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">
          <p className="mb-1 font-medium text-slate-700">Historique des statuts</p>
          <ul className="space-y-0.5 text-slate-500">
            {devis.statusHistory.map((h) => (
              <li key={h.id}>
                {new Date(h.changedAt).toLocaleString("fr-FR")} — {STATUT_LABELS[h.statut]}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-lg border border-slate-200 bg-white p-4 sm:p-6">
        <DevisForm devis={devis} clients={clients} />
      </div>
    </div>
  );
}
