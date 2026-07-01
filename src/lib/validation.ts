import { z } from "zod";

export const clientSchema = z.object({
  prenom: z.string().min(1, "Le prénom est requis"),
  nom: z.string().min(1, "Le nom est requis"),
  raisonSociale: z.string().optional().or(z.literal("")),
  telephone: z.string().min(1, "Le téléphone est requis"),
  email: z.string().email("Email invalide").optional().or(z.literal("")),
  adresse: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
});

export type ClientInput = z.infer<typeof clientSchema>;

export const ligneDevisSchema = z.object({
  id: z.string().optional(),
  designation: z.string().min(1, "La désignation est requise"),
  quantite: z.coerce.number().positive("La quantité doit être positive"),
  prixUnitaire: z.coerce.number().min(0, "Le prix unitaire doit être positif ou nul"),
  type: z.enum(["PIECE", "MAIN_OEUVRE"]),
});

export type LigneDevisInput = z.infer<typeof ligneDevisSchema>;

export const nouveauClientRapideSchema = z.object({
  prenom: z.string().min(1, "Le prénom est requis"),
  nom: z.string().min(1, "Le nom est requis"),
  telephone: z.string().min(1, "Le téléphone est requis"),
});

export const devisSchema = z
  .object({
    clientId: z.string().optional().or(z.literal("")),
    nouveauClient: nouveauClientRapideSchema.optional(),
    dateValidite: z.string().min(1, "La date de validité est requise"),
    appareilMarque: z.string().min(1, "La marque est requise"),
    appareilModele: z.string().min(1, "Le modèle est requis"),
    appareilImei: z.string().optional().or(z.literal("")),
    panneDescription: z.string().min(1, "La description de la panne est requise"),
    tvaActive: z.coerce.boolean().optional().default(false),
    tvaTaux: z.coerce.number().min(0).max(100).optional().default(0),
    notesInternes: z.string().optional().or(z.literal("")),
    notesVisibles: z.string().optional().or(z.literal("")),
    lignes: z.array(ligneDevisSchema).min(1, "Au moins une ligne est requise"),
  })
  .refine((data) => !!data.clientId || !!data.nouveauClient, {
    message: "Sélectionnez un client existant ou renseignez un nouveau client",
    path: ["clientId"],
  });

export type DevisInput = z.infer<typeof devisSchema>;

export const STATUTS_DEVIS = [
  "EN_ATTENTE",
  "ACCEPTE",
  "REFUSE",
  "EN_REPARATION",
  "REPARE",
  "FACTURE",
] as const;

export const STATUT_LABELS: Record<(typeof STATUTS_DEVIS)[number], string> = {
  EN_ATTENTE: "En attente",
  ACCEPTE: "Accepté",
  REFUSE: "Refusé",
  EN_REPARATION: "En réparation",
  REPARE: "Réparé",
  FACTURE: "Facturé",
};
