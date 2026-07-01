"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { changerStatut } from "@/app/actions/devis";
import { STATUT_LABELS, STATUTS_DEVIS } from "@/lib/validation";
import type { StatutDevis } from "@prisma/client";

export default function StatusSelect({
  devisId,
  statut,
}: {
  devisId: string;
  statut: StatutDevis;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function handleChange(value: string) {
    startTransition(async () => {
      await changerStatut(devisId, value);
      router.refresh();
    });
  }

  return (
    <select
      value={statut}
      disabled={pending}
      onChange={(e) => handleChange(e.target.value)}
      className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium disabled:opacity-60"
    >
      {STATUTS_DEVIS.map((s) => (
        <option key={s} value={s}>
          {STATUT_LABELS[s]}
        </option>
      ))}
    </select>
  );
}
