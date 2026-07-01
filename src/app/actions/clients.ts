"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { clientSchema } from "@/lib/validation";

export type ClientFormState = { error?: string; fieldErrors?: Record<string, string> };

function readClientForm(formData: FormData) {
  return {
    prenom: String(formData.get("prenom") ?? ""),
    nom: String(formData.get("nom") ?? ""),
    raisonSociale: String(formData.get("raisonSociale") ?? ""),
    telephone: String(formData.get("telephone") ?? ""),
    email: String(formData.get("email") ?? ""),
    adresse: String(formData.get("adresse") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  };
}

export async function saveClient(
  _prevState: ClientFormState,
  formData: FormData
): Promise<ClientFormState> {
  const id = String(formData.get("id") ?? "");
  const parsed = clientSchema.safeParse(readClientForm(formData));

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] = issue.message;
    }
    return { error: "Merci de corriger les champs en erreur.", fieldErrors };
  }

  const data = {
    prenom: parsed.data.prenom,
    nom: parsed.data.nom,
    raisonSociale: parsed.data.raisonSociale || null,
    telephone: parsed.data.telephone,
    email: parsed.data.email || null,
    adresse: parsed.data.adresse || null,
    notes: parsed.data.notes || null,
  };

  const client = id
    ? await prisma.client.update({ where: { id }, data })
    : await prisma.client.create({ data });

  revalidatePath("/clients");
  redirect(`/clients/${client.id}`);
}

export type DeleteClientState = { error?: string };

export async function deleteClient(
  _prevState: DeleteClientState,
  formData: FormData
): Promise<DeleteClientState> {
  const id = String(formData.get("id") ?? "");

  const devisCount = await prisma.devis.count({ where: { clientId: id } });
  if (devisCount > 0) {
    return {
      error: `Impossible de supprimer ce client : ${devisCount} devis lui sont rattachés.`,
    };
  }

  await prisma.client.delete({ where: { id } });
  revalidatePath("/clients");
  redirect("/clients");
}
