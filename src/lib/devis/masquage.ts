// Cache une partie des coordonnées affichées sur la page d'un devis. Le lien
// /devis/<id> n'a pas de mot de passe : le client doit pouvoir s'y reconnaître,
// mais quelqu'un qui récupérerait le lien ne doit pas obtenir ses coordonnées.

export function masquerEmail(email: string): string {
  const arobase = email.lastIndexOf("@");

  // Pas d'adresse exploitable : on n'en montre aucun morceau
  if (arobase < 1 || arobase === email.length - 1) {
    return "••••••";
  }

  return `${email[0]}•••${email.slice(arobase)}`;
}

export function masquerTelephone(telephone: string): string {
  const chiffres = telephone.replace(/\D/g, "");

  // Trop court pour en montrer la fin sans en révéler l'essentiel
  if (chiffres.length < 6) {
    return "•• •• •• •• ••";
  }

  return `•• •• •• •• ${chiffres.slice(-2)}`;
}
