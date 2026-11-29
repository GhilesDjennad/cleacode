// « 133 € », « 45,50 € » : pas de décimales inutiles sur un prix rond.
const FORMAT_PRIX = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  trailingZeroDisplay: "stripIfInteger",
});

export function formaterPrix(montant: number) {
  return FORMAT_PRIX.format(montant);
}
