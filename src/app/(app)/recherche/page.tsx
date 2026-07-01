import Link from "next/link";
import { prisma } from "@/lib/prisma";
import StatusBadge from "@/components/StatusBadge";

export default async function RecherchePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const [clients, devisList] = q
    ? await Promise.all([
        prisma.client.findMany({
          where: {
            OR: [
              { nom: { contains: q, mode: "insensitive" } },
              { prenom: { contains: q, mode: "insensitive" } },
              { telephone: { contains: q, mode: "insensitive" } },
            ],
          },
          take: 20,
        }),
        prisma.devis.findMany({
          where: {
            OR: [
              { numero: { contains: q, mode: "insensitive" } },
              { client: { nom: { contains: q, mode: "insensitive" } } },
              { client: { prenom: { contains: q, mode: "insensitive" } } },
            ],
          },
          include: { client: true },
          take: 20,
        }),
      ])
    : [[], []];

  return (
    <div className="space-y-6">
      <div>
        <Link href="/" className="text-sm text-slate-500 hover:text-slate-800">
          ← Retour au tableau de bord
        </Link>
      </div>

      <h1 className="text-lg font-semibold text-slate-900">
        Résultats pour « {q ?? ""} »
      </h1>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold text-slate-700">Clients</h2>
        <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {clients.length === 0 && (
            <p className="px-4 py-4 text-center text-sm text-slate-500">Aucun client trouvé.</p>
          )}
          {clients.map((client) => (
            <Link
              key={client.id}
              href={`/clients/${client.id}`}
              className="flex items-center justify-between px-4 py-3 hover:bg-slate-50"
            >
              <p className="font-medium text-slate-900">
                {client.prenom} {client.nom}
              </p>
              <p className="text-sm text-slate-500">{client.telephone}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold text-slate-700">Devis</h2>
        <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {devisList.length === 0 && (
            <p className="px-4 py-4 text-center text-sm text-slate-500">Aucun devis trouvé.</p>
          )}
          {devisList.map((devis) => (
            <Link
              key={devis.id}
              href={`/devis/${devis.id}`}
              className="flex items-center justify-between px-4 py-3 hover:bg-slate-50"
            >
              <div>
                <p className="font-medium text-slate-900">{devis.numero}</p>
                <p className="text-sm text-slate-500">
                  {devis.client.prenom} {devis.client.nom}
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
