# Cleacode - Ce qu'il reste à faire pour le lancement en production

Ce document liste tout ce qu'il faut mettre en place une fois le site terminé, avec pour chaque service **ce qui existe**, **ce que je recommande**, et **ce qu'on a retenu**.

---

## 💳 Stripe (paiements en ligne)

### Ce qui existe
Stripe ne facture **aucun abonnement mensuel** et **aucun frais d'installation**. Le seul coût est une **commission par transaction réussie** :
- **1,5 % + 0,25 €** par paiement pour une carte bancaire européenne standard (l'immense majorité des clients)
- 1,9 % + 0,25 € pour les cartes "premium"/professionnelles
- 3,25 % + 0,25 € pour les cartes émises hors Europe

Exemple concret : sur une commande de 80 €, Stripe prélève environ **1,45 €**, le reste (78,55 €) est viré sur le compte bancaire.

### Recommandation
Aucune alternative crédible à chercher - c'est le tarif standard du marché pour ce type de site, et Stripe reste la solution la plus fiable et la plus simple à intégrer. Rien à négocier ni à comparer ici.

### ✅ Retenu
Stripe tel quel. Coût : uniquement la commission ci-dessus, prélevée automatiquement sur chaque vente.

---

## 🗄️ Supabase (base de données + authentification + stockage)

### Ce qui existe

| | Plan Free | Plan Pro |
|---|---|---|
| Prix | 0 € | ~23 €/mois (25 $) |
| Base de données | 500 Mo | 8 Go |
| Stockage fichiers (photos, PDF) | 1 Go | 100 Go |
| Pause après inactivité | **Oui, après 7 jours sans activité** | Non, jamais |
| Sauvegardes automatiques | Non | Oui, quotidiennes |

Le point bloquant du plan gratuit : si le site ne reçoit **aucune requête pendant 7 jours** (période creuse, vacances, faible trafic), Supabase **met la base de données en pause automatiquement** - le site devient alors inaccessible (erreurs partout) jusqu'à une réactivation manuelle depuis le tableau de bord Supabase.

### Recommandation
Passer au plan Pro dès la mise en production. Ce n'est pas un luxe : pour un site qui prend de vrais paiements, une coupure de service imprévisible après une semaine calme n'est pas acceptable. Le stockage du plan gratuit (1 Go) est aussi déjà limité vu le nombre de photos de clés déjà en place.

### ✅ Retenu
Passage au **plan Pro** confirmé. Coût : ~23 €/mois.

---

## 📧 Resend (envoi d'emails automatiques)

### Ce qui existe

| | Plan Free | Plan Pro |
|---|---|---|
| Prix | 0 € | ~20 $/mois |
| Emails/mois | 3 000 | 50 000 |
| Limite par jour | **100 emails maximum** | Aucune limite quotidienne |
| Domaines vérifiés | 1 | 10 |

Le plan gratuit ne facture jamais de dépassement - il **bloque simplement l'envoi** une fois la limite quotidienne (100/jour) atteinte, jusqu'au lendemain.

### Recommandation
Démarrer en plan Free (gratuit) - largement suffisant pour un démarrage. Le site envoie des emails pour : confirmations de commande, devis, invitations clients, notifications "clé prête". Une fois en production, **surveiller le volume réel** pendant quelques semaines. Si on approche régulièrement les 100 emails/jour (par exemple lors d'un pic d'activité), passer au plan Pro à ce moment-là - pas besoin de payer par anticipation pour un volume qu'on ne connaît pas encore.

### ✅ Retenu
Plan Free au lancement, avec surveillance du volume. Passage au Pro (~20 $/mois) si besoin plus tard.

---

## 🌐 Nom de domaine

### Ce qui existe
Le domaine `cleacode.com` existait déjà, mais on ne sait pas encore si l'oncle y a toujours accès (identifiants, registrar oublié, etc.).

### Recommandation
Vérifier d'abord l'accès à `cleacode.com`. Si l'accès est perdu et impossible à récupérer, acheter un nouveau domaine (`cleacode.fr`, ~10-15 €/an chez un registrar comme OVH ou Ionos) plutôt que de perdre du temps à tenter de récupérer l'ancien.

### ✅ Retenu
Priorité à `cleacode.com` si récupérable. Sinon, `cleacode.fr` en solution de repli.

---

## 💰 Budget mensuel récapitulatif

| Service | Coût mensuel |
|---|---|
| Stripe | 0 € fixe + commission ~1,5-2% sur chaque vente |
| Supabase (Pro) | ~23 € |
| Resend | 0 € (à surveiller) |
| Nom de domaine | ~1 €/mois (10-15 €/an) |

**Total fixe estimé : ~24 €/mois**, plus la commission Stripe proportionnelle au chiffre d'affaires réel.

---

## ✅ Checklist complète avant le lancement

### Comptes & accès
- [ ] Créer/configurer le compte Stripe de production de l'oncle (vérification d'identité KYC requise)
- [ ] Passer Supabase au plan Pro, transférer la propriété du projet vers l'oncle
- [ ] Vérifier l'accès au domaine `cleacode.com`, ou acheter `cleacode.fr` en repli
- [ ] Créer le compte Vercel pour le déploiement, connecter le nom de domaine

### Configuration technique
- [ ] Remplacer toutes les clés API de test par les clés de production (Stripe, Supabase, Resend)
- [ ] Configurer le webhook Stripe en production avec l'URL réelle (`https://cleacode.com/api/webhooks/stripe`)
- [ ] Vérifier le domaine sur Resend une fois le nom de domaine confirmé
- [ ] Vérifier la configuration CORS du bucket Supabase Storage
- [ ] Faire un dernier audit des policies RLS/GRANT sur toutes les tables Supabase

### Contenu & légal
- [ ] Vérifier/rédiger les pages Mentions légales et Confidentialité (liens déjà en place dans le footer)
- [ ] Rédiger des CGV (obligatoires pour la vente en ligne)
- [ ] Obtenir de l'oncle : années d'expérience réelles, email de contact réel, confirmation de l'adresse

### Tests avant l'ouverture au public
- [ ] Test complet d'un paiement réel en mode production (transaction remboursable)
- [ ] Vérifier la réception réelle des emails (devis, confirmations, invitations)
- [ ] Retester l'ensemble du site sur mobile une fois en production

### En attente / reporté
- [ ] Photos du catalogue Ford (en attente d'une solution)
- [ ] Chiffre exact des années d'expérience (placeholder "X ans" dans WhyChooseUs.tsx)

---

## 📄 Note - Mentions légales, Confidentialité et CGV

Ce ne sont pas des textes "inventés" mais des documents à contenu **légalement obligatoire** (Code de la consommation, RGPD, LCEN). Trois approches courantes chez les pros :

- **Générateurs en ligne** (Rocket Lawyer, Legalstart, CNIL pour la partie confidentialité) : formulaire à remplir avec les infos de l'entreprise, texte généré automatiquement conforme. Gratuit à ~50 €, rapide - recommandé pour ce projet.
- **Modèle type + adaptation** : gratuit, mais risque d'oublier des mentions spécifiques à l'activité si le modèle est mal choisi.
- **Avocat/juriste** : rédaction sur-mesure, 150-500 € pour les 3 documents, garantit la conformité - recommandé pour une structure plus importante.

**Infos à récupérer avant de commencer**, quelle que soit l'approche :
- Statut juridique de l'entreprise et nom légal exact
- Numéro SIRET/SIREN
- Adresse du siège social (peut différer de l'adresse boutique)
- Capital social (si société)
- Directeur de publication (généralement le gérant)

**Recommandation retenue** : passer par un générateur en ligne ou d'un modèle type + adaptation. Pour un site qui prend de vrais paiements, faire relire le résultat final par un professionnel avant publication reste conseillé.