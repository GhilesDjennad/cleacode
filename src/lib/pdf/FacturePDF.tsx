import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

type LigneFacture = {
  marquePrincipale: string;
  modele: string;
  prix: number;
  quantite: number;
};

type FacturePDFProps = {
  numeroCommande: string;
  date: string;
  nom: string;
  prenom: string;
  lignes: LigneFacture[];
  total: number;
};

const styles = StyleSheet.create({
  page: {
    padding: 32,
    fontSize: 11,
    fontFamily: "Helvetica",
  },
  titre: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 4,
  },
  sousTitre: {
    fontSize: 11,
    color: "#666666",
    marginBottom: 24,
  },
  ligneInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  bloc: {
    flexDirection: "column",
    gap: 2,
  },
  labelInfo: {
    color: "#666666",
    fontSize: 9,
    textTransform: "uppercase",
  },
  tableau: {
    marginTop: 16,
  },
  ligneTableau: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
    paddingVertical: 8,
  },
  enteteTableau: {
    flexDirection: "row",
    borderBottomWidth: 2,
    borderBottomColor: "#000000",
    paddingBottom: 8,
    fontWeight: "bold",
  },
  colonneArticle: {
    flex: 3,
  },
  colonneQuantite: {
    flex: 1,
    textAlign: "center",
  },
  colonnePrix: {
    flex: 1,
    textAlign: "right",
  },
  colonneTotal: {
    flex: 1,
    textAlign: "right",
  },
  totalGeneral: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 24,
    paddingTop: 12,
    borderTopWidth: 2,
    borderTopColor: "#000000",
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "bold",
    marginRight: 16,
  },
  totalMontant: {
    fontSize: 14,
    fontWeight: "bold",
  },
});

export function FacturePDF({
  numeroCommande,
  date,
  nom,
  prenom,
  lignes,
  total,
}: FacturePDFProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.titre}>Cleacode</Text>
        <Text style={styles.sousTitre}>Facture de commande</Text>

        <View style={styles.ligneInfo}>
          <View style={styles.bloc}>
            <Text style={styles.labelInfo}>Facturé à</Text>
            <Text>
              {prenom} {nom}
            </Text>
          </View>
          <View style={styles.bloc}>
            <Text style={styles.labelInfo}>N° de commande</Text>
            <Text>{numeroCommande}</Text>
          </View>
          <View style={styles.bloc}>
            <Text style={styles.labelInfo}>Date</Text>
            <Text>{date}</Text>
          </View>
        </View>

        <View style={styles.tableau}>
          <View style={styles.enteteTableau}>
            <Text style={styles.colonneArticle}>Article</Text>
            <Text style={styles.colonneQuantite}>Qté</Text>
            <Text style={styles.colonnePrix}>Prix unitaire</Text>
            <Text style={styles.colonneTotal}>Total</Text>
          </View>

          {lignes.map((ligne, index) => (
            <View key={index} style={styles.ligneTableau}>
              <Text style={styles.colonneArticle}>
                {ligne.marquePrincipale} {ligne.modele}
              </Text>
              <Text style={styles.colonneQuantite}>{ligne.quantite}</Text>
              <Text style={styles.colonnePrix}>{ligne.prix.toFixed(2)} €</Text>
              <Text style={styles.colonneTotal}>
                {(ligne.prix * ligne.quantite).toFixed(2)} €
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.totalGeneral}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalMontant}>{total.toFixed(2)} €</Text>
        </View>
      </Page>
    </Document>
  );
}
