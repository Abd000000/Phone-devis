import Link from "next/link";
import { prisma } from "@/lib/prisma";
import StatusBadge from "@/components/StatusBadge";
import { STATUT_LABELS, STATUTS_DEVIS } from "@/lib/validation";
import { calculerTotaux } from "@/lib/totals";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [counts, devisRevenus, derniersDevis] = await Promise.all([
    prisma.devis.groupBy({ by: ["statut"], _count: { _all: true } }),
    prisma.devis.findMany({
      where: { statut: { in: ["ACCEPTE", "FACTURE"] } },
      include: { lignes: true },
    }),
    prisma.devis.findMany({
      orderBy: { dateCreation: "desc" },
      take: 5,
      include: { client: true, lignes: true },
    }),
  ]);

  const countByStatut = Object.fromEntries(counts.map((c) => [c.statut, c._count._all]));

  const chiffreAffairesPotentiel = devisRevenus.reduce((sum, devis) => {
    const { totalTTC } = calculerTotaux(devis.lignes, devis.tvaActive, devis.tvaTaux);
    return sum + totalTTC;
  }, 0);

  return (
    <div className="space-y-6">
      <h1 className="text-lg font-semibold text-slate-900">Tableau de bord</h1>

      <form action="/recherche" method="get" className="flex gap-2">
        <input
          type="search"
          name="q"
          placeholder="Rechercher un client ou un numéro de devis..."
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Rechercher
        </button>
      </form>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <p className="text-sm text-slate-500">Chiffre d&apos;affaires potentiel</p>
        <p className="text-2xl font-semibold text-slate-900">
          {chiffreAffairesPotentiel.toFixed(2)} €
        </p>
        <p className="text-xs text-slate-400">Total des devis acceptés ou facturés</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {STATUTS_DEVIS.map((statut) => (
          <Link
            key={statut}
            href={`/devis?statut=${statut}`}
            className="rounded-lg border border-slate-200 bg-white p-3 hover:bg-slate-50"
          >
            <p className="text-2xl font-semibold text-slate-900">{countByStatut[statut] ?? 0}</p>
            <p className="text-xs text-slate-500">{STATUT_LABELS[statut]}</p>
          </Link>
        ))}
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Derniers devis</h2>
          <Link href="/devis" className="text-sm text-blue-600 hover:underline">
            Voir tous les devis
          </Link>
        </div>
        <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {derniersDevis.length === 0 && (
            <p className="px-4 py-6 text-center text-sm text-slate-500">Aucun devis pour l&apos;instant.</p>
          )}
          {derniersDevis.map((devis) => {
            const { totalTTC } = calculerTotaux(devis.lignes, devis.tvaActive, devis.tvaTaux);
            return (
              <Link
                key={devis.id}
                href={`/devis/${devis.id}`}
                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50"
              >
                <div className="min-w-0">
                  <p className="font-medium text-slate-900">{devis.numero}</p>
                  <p className="truncate text-sm text-slate-500">
                    {devis.client.prenom} {devis.client.nom}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <StatusBadge statut={devis.statut} />
                  <span className="text-sm text-slate-700">{totalTTC.toFixed(2)} €</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
