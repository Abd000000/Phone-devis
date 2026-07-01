import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  const clients = await prisma.client.findMany({
    where: q
      ? {
          OR: [
            { nom: { contains: q, mode: "insensitive" } },
            { prenom: { contains: q, mode: "insensitive" } },
            { telephone: { contains: q, mode: "insensitive" } },
            { raisonSociale: { contains: q, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-lg font-semibold text-slate-900">Clients</h1>
        <Link
          href="/clients/nouveau"
          className="rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + Nouveau client
        </Link>
      </div>

      <form method="get" className="flex gap-2">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Rechercher par nom ou téléphone..."
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Rechercher
        </button>
      </form>

      <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
        {clients.length === 0 && (
          <p className="px-4 py-6 text-center text-sm text-slate-500">Aucun client trouvé.</p>
        )}
        {clients.map((client) => (
          <Link
            key={client.id}
            href={`/clients/${client.id}`}
            className="flex items-center justify-between px-4 py-3 hover:bg-slate-50"
          >
            <div>
              <p className="font-medium text-slate-900">
                {client.prenom} {client.nom}
                {client.raisonSociale ? ` — ${client.raisonSociale}` : ""}
              </p>
              <p className="text-sm text-slate-500">{client.telephone}</p>
            </div>
            <span className="text-slate-400">›</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
