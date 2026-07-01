"use client";

import { useActionState } from "react";
import { deleteClient, type DeleteClientState } from "@/app/actions/clients";

const initialState: DeleteClientState = {};

export default function DeleteClientButton({ clientId }: { clientId: string }) {
  const [state, formAction, pending] = useActionState(deleteClient, initialState);

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!confirm("Supprimer ce client ? Cette action est irréversible.")) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={clientId} />
      {state.error && <p className="mb-2 text-xs text-red-600">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
      >
        {pending ? "Suppression..." : "Supprimer le client"}
      </button>
    </form>
  );
}
