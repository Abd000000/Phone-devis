"use client";

import { ligneTotal } from "@/lib/totals";

export type LigneState = {
  key: string;
  designation: string;
  quantite: number;
  prixUnitaire: number;
  type: "PIECE" | "MAIN_OEUVRE";
};

export function newLigne(): LigneState {
  return {
    key: crypto.randomUUID(),
    designation: "",
    quantite: 1,
    prixUnitaire: 0,
    type: "PIECE",
  };
}

export default function LigneDevisEditor({
  lignes,
  onChange,
}: {
  lignes: LigneState[];
  onChange: (lignes: LigneState[]) => void;
}) {
  function updateLigne(key: string, patch: Partial<LigneState>) {
    onChange(lignes.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  }

  function removeLigne(key: string) {
    onChange(lignes.filter((l) => l.key !== key));
  }

  return (
    <div className="space-y-3">
      <div className="space-y-3">
        {lignes.map((ligne) => (
          <div
            key={ligne.key}
            className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-12 sm:items-center sm:gap-3"
          >
            <input
              type="text"
              placeholder="Désignation (ex: Remplacement écran)"
              value={ligne.designation}
              onChange={(e) => updateLigne(ligne.key, { designation: e.target.value })}
              className="col-span-2 rounded-md border border-slate-300 px-2 py-1.5 text-sm sm:col-span-4"
            />
            <select
              value={ligne.type}
              onChange={(e) =>
                updateLigne(ligne.key, { type: e.target.value as LigneState["type"] })
              }
              className="rounded-md border border-slate-300 px-2 py-1.5 text-sm sm:col-span-2"
            >
              <option value="PIECE">Pièce</option>
              <option value="MAIN_OEUVRE">Main d&apos;œuvre</option>
            </select>
            <input
              type="number"
              min={0}
              step="0.01"
              placeholder="Qté"
              value={ligne.quantite}
              onChange={(e) => updateLigne(ligne.key, { quantite: Number(e.target.value) })}
              className="rounded-md border border-slate-300 px-2 py-1.5 text-sm sm:col-span-2"
            />
            <input
              type="number"
              min={0}
              step="0.01"
              placeholder="Prix unitaire"
              value={ligne.prixUnitaire}
              onChange={(e) => updateLigne(ligne.key, { prixUnitaire: Number(e.target.value) })}
              className="rounded-md border border-slate-300 px-2 py-1.5 text-sm sm:col-span-2"
            />
            <div className="flex items-center justify-between text-sm font-medium text-slate-700 sm:col-span-1 sm:justify-end">
              <span className="sm:hidden">Total</span>
              {ligneTotal(ligne).toFixed(2)} €
            </div>
            <button
              type="button"
              onClick={() => removeLigne(ligne.key)}
              className="col-span-2 text-right text-xs text-red-600 hover:underline sm:col-span-1"
            >
              Supprimer
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onChange([...lignes, newLigne()])}
        className="rounded-md border border-dashed border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
      >
        + Ajouter une ligne
      </button>
    </div>
  );
}
