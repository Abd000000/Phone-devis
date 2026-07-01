"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { devisSchema, STATUTS_DEVIS } from "@/lib/validation";
import { generateDevisNumero } from "@/lib/devis-number";
import { z } from "zod";

export type DevisFormState = { error?: string; fieldErrors?: Record<string, string> };

function readDevisForm(formData: FormData) {
  let lignes: unknown = [];
  try {
    lignes = JSON.parse(String(formData.get("lignes") ?? "[]"));
  } catch {
    lignes = [];
  }

  const clientId = String(formData.get("clientId") ?? "");
  const newClientPrenom = String(formData.get("newClientPrenom") ?? "");
  const newClientNom = String(formData.get("newClientNom") ?? "");
  const newClientTelephone = String(formData.get("newClientTelephone") ?? "");

  const nouveauClient =
    !clientId && (newClientPrenom || newClientNom || newClientTelephone)
      ? { prenom: newClientPrenom, nom: newClientNom, telephone: newClientTelephone }
      : undefined;

  return {
    clientId,
    nouveauClient,
    dateValidite: String(formData.get("dateValidite") ?? ""),
    appareilMarque: String(formData.get("appareilMarque") ?? ""),
    appareilModele: String(formData.get("appareilModele") ?? ""),
    appareilImei: String(formData.get("appareilImei") ?? ""),
    panneDescription: String(formData.get("panneDescription") ?? ""),
    tvaActive: formData.get("tvaActive") === "on",
    tvaTaux: String(formData.get("tvaTaux") ?? "0"),
    notesInternes: String(formData.get("notesInternes") ?? ""),
    notesVisibles: String(formData.get("notesVisibles") ?? ""),
    lignes,
  };
}

export async function saveDevis(
  _prevState: DevisFormState,
  formData: FormData
): Promise<DevisFormState> {
  const id = String(formData.get("id") ?? "");
  const parsed = devisSchema.safeParse(readDevisForm(formData));

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] = issue.message;
    }
    return { error: "Merci de corriger les champs en erreur.", fieldErrors };
  }

  const data = parsed.data;
  const ligneData = data.lignes.map((l, index) => ({
    designation: l.designation,
    quantite: l.quantite,
    prixUnitaire: l.prixUnitaire,
    type: l.type,
    ordre: index,
  }));

  let clientId = data.clientId || "";
  if (!clientId && data.nouveauClient) {
    const nouveau = await prisma.client.create({ data: data.nouveauClient });
    clientId = nouveau.id;
  }

  let devisId: string;

  if (id) {
    await prisma.$transaction([
      prisma.devis.update({
        where: { id },
        data: {
          clientId,
          dateValidite: new Date(data.dateValidite),
          appareilMarque: data.appareilMarque,
          appareilModele: data.appareilModele,
          appareilImei: data.appareilImei || null,
          panneDescription: data.panneDescription,
          tvaActive: data.tvaActive,
          tvaTaux: data.tvaTaux,
          notesInternes: data.notesInternes || null,
          notesVisibles: data.notesVisibles || null,
        },
      }),
      prisma.ligneDevis.deleteMany({ where: { devisId: id } }),
      prisma.ligneDevis.createMany({
        data: ligneData.map((l) => ({ ...l, devisId: id })),
      }),
    ]);
    devisId = id;
  } else {
    const numero = await generateDevisNumero();
    const created = await prisma.devis.create({
      data: {
        numero,
        clientId,
        dateValidite: new Date(data.dateValidite),
        appareilMarque: data.appareilMarque,
        appareilModele: data.appareilModele,
        appareilImei: data.appareilImei || null,
        panneDescription: data.panneDescription,
        tvaActive: data.tvaActive,
        tvaTaux: data.tvaTaux,
        notesInternes: data.notesInternes || null,
        notesVisibles: data.notesVisibles || null,
        lignes: { create: ligneData },
        statusHistory: { create: { statut: "EN_ATTENTE" } },
      },
    });
    devisId = created.id;
  }

  revalidatePath("/devis");
  revalidatePath(`/devis/${devisId}`);
  redirect(`/devis/${devisId}`);
}

const statutEnum = z.enum(STATUTS_DEVIS);

export async function changerStatut(devisId: string, statut: string): Promise<void> {
  const parsed = statutEnum.safeParse(statut);
  if (!parsed.success) return;

  await prisma.$transaction([
    prisma.devis.update({ where: { id: devisId }, data: { statut: parsed.data } }),
    prisma.statusHistory.create({ data: { devisId, statut: parsed.data } }),
  ]);

  revalidatePath("/devis");
  revalidatePath(`/devis/${devisId}`);
  revalidatePath("/");
}

export async function duplicateDevis(devisId: string): Promise<void> {
  const original = await prisma.devis.findUnique({
    where: { id: devisId },
    include: { lignes: true },
  });
  if (!original) return;

  const numero = await generateDevisNumero();
  const dateValidite = new Date();
  dateValidite.setDate(dateValidite.getDate() + 30);

  const copy = await prisma.devis.create({
    data: {
      numero,
      clientId: original.clientId,
      dateValidite,
      appareilMarque: original.appareilMarque,
      appareilModele: original.appareilModele,
      appareilImei: original.appareilImei,
      panneDescription: original.panneDescription,
      tvaActive: original.tvaActive,
      tvaTaux: original.tvaTaux,
      notesVisibles: original.notesVisibles,
      statut: "EN_ATTENTE",
      lignes: {
        create: original.lignes.map((l, index) => ({
          designation: l.designation,
          quantite: l.quantite,
          prixUnitaire: l.prixUnitaire,
          type: l.type,
          ordre: index,
        })),
      },
      statusHistory: { create: { statut: "EN_ATTENTE" } },
    },
  });

  revalidatePath("/devis");
  redirect(`/devis/${copy.id}`);
}

export type DeleteDevisState = { error?: string };

export async function deleteDevis(
  _prevState: DeleteDevisState,
  formData: FormData
): Promise<DeleteDevisState> {
  const id = String(formData.get("id") ?? "");
  await prisma.devis.delete({ where: { id } });
  revalidatePath("/devis");
  redirect("/devis");
}
