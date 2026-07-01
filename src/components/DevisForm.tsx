"use client";

import { useMemo, useState } from "react";
import { useActionState } from "react";
import { saveDevis, type DevisFormState } from "@/app/actions/devis";
import LigneDevisEditor, { newLigne, type LigneState } from "@/components/LigneDevisEditor";
import { calculerTotaux } from "@/lib/totals";
import type { Client, Devis, LigneDevis } from "@prisma/client";

const initialState: DevisFormState = {};

function toDateInputValue(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function defaultDateValidite(): string {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return toDateInputValue(date);
}

type DevisWithLignes = Devis & { lignes: LigneDevis[] };

export default function DevisForm({
  devis,
  clients,
  defaultClientId,
}: {
  devis?: DevisWithLignes;
  clients: Client[];
  defaultClientId?: string;
}) {
  const [state, formAction, pending] = useActionState(saveDevis, initialState);

  const [clientMode, setClientMode] = useState<"existing" | "new">(
    devis || defaultClientId ? "existing" : clients.length > 0 ? "existing" : "new"
  );
  const [clientId, setClientId] = useState(devis?.clientId ?? defaultClientId ?? "");
  const [tvaActive, setTvaActive] = useState(devis?.tvaActive ?? false);
  const [tvaTaux, setTvaTaux] = useState(devis?.tvaTaux ?? 20);
  const [lignes, setLignes] = useState<LigneState[]>(
    devis && devis.lignes.length > 0
      ? [...devis.lignes]
          .sort((a, b) => a.ordre - b.ordre)
          .map((l) => ({
            key: l.id,
            designation: l.designation,
            quantite: l.quantite,
            prixUnitaire: l.prixUnitaire,
            type: l.type,
          }))
      : [newLigne()]
  );

  const totaux = useMemo(
    () => calculerTotaux(lignes, tvaActive, tvaTaux),
    [lignes, tvaActive, tvaTaux]
  );

  return (
    <form action={formAction} className="space-y-6">
      {devis && <input type="hidden" name="id" value={devis.id} />}
      <input type="hidden" name="lignes" value={JSON.stringify(lignes)} />

      {state.error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Client</h2>
        {!devis && (
          <div className="flex gap-4 text-sm">
            <label className="flex items-center gap-1.5">
              <input
                type="radio"
                checked={clientMode === "existing"}
                onChange={() => setClientMode("existing")}
              />
              Client existant
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="radio"
                checked={clientMode === "new"}
                onChange={() => setClientMode("new")}
              />
              Nouveau client
            </label>
          </div>
        )}

        {clientMode === "existing" ? (
          <select
            name="clientId"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            required
            disabled={!!devis}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
          >
            <option value="">Sélectionner un client...</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.prenom} {c.nom} — {c.telephone}
              </option>
            ))}
          </select>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              name="newClientPrenom"
              placeholder="Prénom"
              required
              className="rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              name="newClientNom"
              placeholder="Nom"
              required
              className="rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              name="newClientTelephone"
              placeholder="Téléphone"
              required
              className="rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        )}
        {state.fieldErrors?.clientId && (
          <p className="text-xs text-red-600">{state.fieldErrors.clientId}</p>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">Appareil</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            name="appareilMarque"
            placeholder="Marque (ex: Apple)"
            required
            defaultValue={devis?.appareilMarque}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            name="appareilModele"
            placeholder="Modèle (ex: iPhone 13)"
            required
            defaultValue={devis?.appareilModele}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            name="appareilImei"
            placeholder="IMEI / numéro de série (optionnel)"
            defaultValue={devis?.appareilImei ?? ""}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <textarea
          name="panneDescription"
          placeholder="Panne signalée par le client"
          required
          rows={2}
          defaultValue={devis?.panneDescription}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Lignes du devis</h2>
          <label className="flex items-center gap-1.5 text-sm text-slate-600">
            <input
              type="checkbox"
              name="tvaActive"
              checked={tvaActive}
              onChange={(e) => setTvaActive(e.target.checked)}
            />
            TVA
            {tvaActive && (
              <input
                type="number"
                name="tvaTaux"
                min={0}
                max={100}
                step="0.1"
                value={tvaTaux}
                onChange={(e) => setTvaTaux(Number(e.target.value))}
                className="ml-1 w-16 rounded-md border border-slate-300 px-2 py-1 text-sm"
              />
            )}
            {tvaActive && "%"}
          </label>
        </div>

        <LigneDevisEditor lignes={lignes} onChange={setLignes} />
        {state.fieldErrors?.lignes && (
          <p className="text-xs text-red-600">{state.fieldErrors.lignes}</p>
        )}

        <div className="ml-auto max-w-xs space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Total HT</span>
            <span>{totaux.totalHT.toFixed(2)} €</span>
          </div>
          {tvaActive && (
            <div className="flex justify-between">
              <span className="text-slate-500">TVA</span>
              <span>{totaux.montantTva.toFixed(2)} €</span>
            </div>
          )}
          <div className="flex justify-between font-semibold text-slate-900">
            <span>Total TTC</span>
            <span>{totaux.totalTTC.toFixed(2)} €</span>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-slate-700">
            Date de validité du devis
          </label>
          <input
            type="date"
            name="dateValidite"
            required
            defaultValue={
              devis ? toDateInputValue(new Date(devis.dateValidite)) : defaultDateValidite()
            }
            className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">
            Notes visibles sur le devis (conditions, garantie...)
          </label>
          <textarea
            name="notesVisibles"
            rows={2}
            defaultValue={devis?.notesVisibles ?? ""}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">
            Notes internes (non visibles sur le PDF)
          </label>
          <textarea
            name="notesInternes"
            rows={2}
            defaultValue={devis?.notesInternes ?? ""}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </section>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
      >
        {pending ? "Enregistrement..." : devis ? "Enregistrer les modifications" : "Créer le devis"}
      </button>
    </form>
  );
}
