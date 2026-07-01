"use client";

import { useActionState } from "react";
import { saveClient, type ClientFormState } from "@/app/actions/clients";
import type { Client } from "@prisma/client";

const initialState: ClientFormState = {};

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required,
  error,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  type?: string;
  required?: boolean;
  error?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      {type === "textarea" ? (
        <textarea
          id={name}
          name={name}
          defaultValue={defaultValue ?? ""}
          rows={3}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          required={required}
          defaultValue={defaultValue ?? ""}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      )}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default function ClientForm({ client }: { client?: Client }) {
  const [state, formAction, pending] = useActionState(saveClient, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {client && <input type="hidden" name="id" value={client.id} />}

      {state.error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field
          label="Prénom"
          name="prenom"
          required
          defaultValue={client?.prenom}
          error={state.fieldErrors?.prenom}
        />
        <Field
          label="Nom"
          name="nom"
          required
          defaultValue={client?.nom}
          error={state.fieldErrors?.nom}
        />
      </div>

      <Field
        label="Raison sociale (optionnel)"
        name="raisonSociale"
        defaultValue={client?.raisonSociale}
        error={state.fieldErrors?.raisonSociale}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field
          label="Téléphone"
          name="telephone"
          required
          defaultValue={client?.telephone}
          error={state.fieldErrors?.telephone}
        />
        <Field
          label="Email (optionnel)"
          name="email"
          type="email"
          defaultValue={client?.email}
          error={state.fieldErrors?.email}
        />
      </div>

      <Field
        label="Adresse (optionnel)"
        name="adresse"
        defaultValue={client?.adresse}
        error={state.fieldErrors?.adresse}
      />

      <Field
        label="Notes libres"
        name="notes"
        type="textarea"
        defaultValue={client?.notes}
        error={state.fieldErrors?.notes}
      />

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
      >
        {pending ? "Enregistrement..." : client ? "Enregistrer les modifications" : "Créer le client"}
      </button>
    </form>
  );
}
