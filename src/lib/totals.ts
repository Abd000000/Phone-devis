export type LigneCalculable = {
  quantite: number;
  prixUnitaire: number;
};

export function ligneTotal(ligne: LigneCalculable): number {
  return round2(ligne.quantite * ligne.prixUnitaire);
}

export function calculerTotaux(
  lignes: LigneCalculable[],
  tvaActive: boolean,
  tvaTaux: number
) {
  const totalHT = round2(lignes.reduce((sum, l) => sum + ligneTotal(l), 0));
  const montantTva = tvaActive ? round2(totalHT * (tvaTaux / 100)) : 0;
  const totalTTC = round2(totalHT + montantTva);

  return { totalHT, montantTva, totalTTC };
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
