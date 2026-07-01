import { Document, Page, Text, View, StyleSheet, Image } from "@react-pdf/renderer";
import type { Client, Devis, LigneDevis } from "@prisma/client";
import { calculerTotaux, ligneTotal } from "@/lib/totals";
import { STATUT_LABELS } from "@/lib/validation";

const styles = StyleSheet.create({
  page: { padding: 32, fontSize: 10, fontFamily: "Helvetica", color: "#1e293b" },
  headerRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 24 },
  logo: { width: 90, height: 90, objectFit: "contain", marginBottom: 8 },
  companyBlock: { maxWidth: 260 },
  companyName: { fontSize: 14, fontWeight: 700, marginBottom: 4 },
  muted: { color: "#64748b" },
  title: { fontSize: 18, fontWeight: 700, marginBottom: 2, textAlign: "right" },
  section: { marginBottom: 16 },
  sectionTitle: {
    fontSize: 10,
    fontWeight: 700,
    textTransform: "uppercase",
    color: "#64748b",
    marginBottom: 4,
  },
  twoCol: { flexDirection: "row", justifyContent: "space-between", gap: 24 },
  table: { borderTopWidth: 1, borderColor: "#cbd5e1" },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#e2e8f0",
    paddingVertical: 6,
  },
  tableHeaderRow: {
    flexDirection: "row",
    backgroundColor: "#f1f5f9",
    paddingVertical: 6,
    fontWeight: 700,
  },
  colDesignation: { flex: 4 },
  colType: { flex: 2 },
  colQte: { flex: 1, textAlign: "right" },
  colPrix: { flex: 1.5, textAlign: "right" },
  colTotal: { flex: 1.5, textAlign: "right" },
  totalsBlock: { marginTop: 12, alignSelf: "flex-end", width: 220 },
  totalsRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 2 },
  totalsRowFinal: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 6,
    marginTop: 4,
    borderTopWidth: 1,
    borderColor: "#1e293b",
    fontWeight: 700,
    fontSize: 12,
  },
  footer: { position: "absolute", bottom: 32, left: 32, right: 32, fontSize: 8, color: "#94a3b8" },
});

const TYPE_LABELS: Record<LigneDevis["type"], string> = {
  PIECE: "Pièce",
  MAIN_OEUVRE: "Main d'œuvre",
};

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("fr-FR");
}

function formatEuros(value: number) {
  return `${value.toFixed(2)} €`;
}

type DevisComplet = Devis & { client: Client; lignes: LigneDevis[] };

export default function DevisDocument({ devis }: { devis: DevisComplet }) {
  const totaux = calculerTotaux(devis.lignes, devis.tvaActive, devis.tvaTaux);

  const companyName = process.env.COMPANY_NAME || "Votre entreprise";
  const companyAddress = process.env.COMPANY_ADDRESS || "";
  const companyPhone = process.env.COMPANY_PHONE || "";
  const companyEmail = process.env.COMPANY_EMAIL || "";
  const companySiret = process.env.COMPANY_SIRET || "";
  const conditions = process.env.DEVIS_CONDITIONS || "";
  const logoUrl = process.env.COMPANY_LOGO_URL;

  return (
    <Document
      title={devis.numero}
      author={companyName}
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.headerRow}>
          <View style={styles.companyBlock}>
            {logoUrl && <Image src={logoUrl} style={styles.logo} />}
            <Text style={styles.companyName}>{companyName}</Text>
            {companyAddress && <Text style={styles.muted}>{companyAddress}</Text>}
            {companyPhone && <Text style={styles.muted}>Tél : {companyPhone}</Text>}
            {companyEmail && <Text style={styles.muted}>{companyEmail}</Text>}
            {companySiret && <Text style={styles.muted}>SIRET : {companySiret}</Text>}
          </View>
          <View>
            <Text style={styles.title}>DEVIS</Text>
            <Text style={[styles.muted, { textAlign: "right" }]}>{devis.numero}</Text>
            <Text style={[styles.muted, { textAlign: "right" }]}>
              Date : {formatDate(devis.dateCreation)}
            </Text>
            <Text style={[styles.muted, { textAlign: "right" }]}>
              Valable jusqu&apos;au : {formatDate(devis.dateValidite)}
            </Text>
            <Text style={[styles.muted, { textAlign: "right" }]}>
              Statut : {STATUT_LABELS[devis.statut]}
            </Text>
          </View>
        </View>

        <View style={[styles.section, styles.twoCol]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>Client</Text>
            <Text>
              {devis.client.prenom} {devis.client.nom}
            </Text>
            {devis.client.raisonSociale && <Text>{devis.client.raisonSociale}</Text>}
            <Text>{devis.client.telephone}</Text>
            {devis.client.email && <Text>{devis.client.email}</Text>}
            {devis.client.adresse && <Text>{devis.client.adresse}</Text>}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>Appareil</Text>
            <Text>
              {devis.appareilMarque} {devis.appareilModele}
            </Text>
            {devis.appareilImei && <Text>IMEI / N° série : {devis.appareilImei}</Text>}
            <Text style={{ marginTop: 4 }}>Panne signalée : {devis.panneDescription}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.table}>
            <View style={styles.tableHeaderRow}>
              <Text style={styles.colDesignation}>Désignation</Text>
              <Text style={styles.colType}>Type</Text>
              <Text style={styles.colQte}>Qté</Text>
              <Text style={styles.colPrix}>Prix unit.</Text>
              <Text style={styles.colTotal}>Total</Text>
            </View>
            {devis.lignes.map((ligne) => (
              <View key={ligne.id} style={styles.tableRow}>
                <Text style={styles.colDesignation}>{ligne.designation}</Text>
                <Text style={styles.colType}>{TYPE_LABELS[ligne.type]}</Text>
                <Text style={styles.colQte}>{ligne.quantite}</Text>
                <Text style={styles.colPrix}>{formatEuros(ligne.prixUnitaire)}</Text>
                <Text style={styles.colTotal}>{formatEuros(ligneTotal(ligne))}</Text>
              </View>
            ))}
          </View>

          <View style={styles.totalsBlock}>
            <View style={styles.totalsRow}>
              <Text>Total HT</Text>
              <Text>{formatEuros(totaux.totalHT)}</Text>
            </View>
            {devis.tvaActive && (
              <View style={styles.totalsRow}>
                <Text>TVA ({devis.tvaTaux}%)</Text>
                <Text>{formatEuros(totaux.montantTva)}</Text>
              </View>
            )}
            <View style={styles.totalsRowFinal}>
              <Text>Total TTC</Text>
              <Text>{formatEuros(totaux.totalTTC)}</Text>
            </View>
          </View>
        </View>

        {devis.notesVisibles && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Conditions</Text>
            <Text>{devis.notesVisibles}</Text>
          </View>
        )}

        {conditions && (
          <View style={styles.footer}>
            <Text>{conditions}</Text>
          </View>
        )}
      </Page>
    </Document>
  );
}
