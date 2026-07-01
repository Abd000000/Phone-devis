import Link from "next/link";
import { prisma } from "@/lib/prisma";
import StatusBadge from "@/components/StatusBadge";
import { STATUT_LABELS, STATUTS_DEVIS } from "@/lib/validation";
import { calculerTotaux } from "@/lib/totals";
import type { StatutDevis } from "@prisma/client";

export default async function DevisPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string; q?: string }>;
}) {
  const { statut, q } = await searchParams;
  const statutFiltre = STATUTS_DEVIS.includes(statut as StatutDevis)
    ? (statut as StatutDevis)
    : undefined;

  const devisList = await prisma.devis.findMany({
    where: {
      statut: statutFiltre,
      ...(q
        ? {
            OR: [
              { numero: { contains: q, mode: "insensitive" } },
              { client: { nom: { contains: q, mode: "insensitive" } } },
              { client: { prenom: { contains: q, mode: "insensitive" } } },
            ],
          }
        : {}),
    },
    include: { client: true, lignes: true },
    orderBy: { dateCreation: "desc" },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-lg font-semibold text-slate-900">Devis</h1>
        <Link
          href="/devis/nouveau"
          className="rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + Nouveau devis
        </Link>
      </div>

      <form method="get" className="flex gap-2">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Rechercher par numéro ou client..."
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        {statutFiltre && <input type="hidden" name="statut" value={statutFiltre} />}
        <button
          type="submit"
          className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Rechercher
        </button>
      </form>

      <div className="flex flex-wrap gap-2 text-sm">
        <Link
          href={q ? `/devis?q=${encodeURIComponent(q)}` : "/devis"}
          className={`rounded-full px-3 py-1 ${
            !statutFiltre ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"
          }`}
        >
          Tous
        </Link>
        {STATUTS_DEVIS.map((s) => (
          <Link
            key={s}
            href={`/devis?statut=${s}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
            className={`rounded-full px-3 py-1 ${
              statutFiltre === s ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"
            }`}
          >
            {STATUT_LABELS[s]}
          </Link>
        ))}
      </div>

      <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
        {devisList.length === 0 && (
          <p className="px-4 py-6 text-center text-sm text-slate-500">Aucun devis trouvé.</p>
        )}
        {devisList.map((devis) => {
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
                  {devis.client.prenom} {devis.client.nom} — {devis.appareilMarque}{" "}
                  {devis.appareilModele}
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
    </div>
  );
}
