import { prisma } from "./prisma";

// Génère un numéro de devis unique et séquentiel par année, ex: DEVIS-2026-001.
// Le compteur est incrémenté de façon atomique via un upsert sur DevisCounter.
export async function generateDevisNumero(): Promise<string> {
  const year = new Date().getFullYear();

  const counter = await prisma.devisCounter.upsert({
    where: { year },
    create: { year, lastNumber: 1 },
    update: { lastNumber: { increment: 1 } },
  });

  const sequence = counter.lastNumber.toString().padStart(3, "0");
  return `DEVIS-${year}-${sequence}`;
}
