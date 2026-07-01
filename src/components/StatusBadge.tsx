import { STATUT_LABELS } from "@/lib/validation";
import type { StatutDevis } from "@prisma/client";

const STATUS_STYLES: Record<StatutDevis, string> = {
  EN_ATTENTE: "bg-amber-50 text-amber-700 ring-amber-600/20",
  ACCEPTE: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  REFUSE: "bg-red-50 text-red-700 ring-red-600/20",
  EN_REPARATION: "bg-blue-50 text-blue-700 ring-blue-600/20",
  REPARE: "bg-violet-50 text-violet-700 ring-violet-600/20",
  FACTURE: "bg-slate-100 text-slate-700 ring-slate-600/20",
};

export default function StatusBadge({ statut }: { statut: StatutDevis }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[statut]}`}
    >
      {STATUT_LABELS[statut]}
    </span>
  );
}
