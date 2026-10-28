-- 001 : un remboursement Stripe ne peut être enregistré qu'une seule fois.
--
-- À exécuter dans l'éditeur SQL de Supabase AVANT de déployer le code qui
-- enregistre stripe_refund_id dans remboursements_devis (étape suivante).
-- Les anciennes lignes de remboursements_devis resteront à NULL : une
-- contrainte UNIQUE accepte plusieurs NULL, aucune donnée à reprendre.

begin;

-- 1. Remboursements de commandes : l'identifiant Stripe devient unique
alter table public.remboursements
  add constraint remboursements_stripe_refund_id_key unique (stripe_refund_id);

-- 2. Remboursements de devis : on ajoute l'identifiant Stripe, lui aussi unique
alter table public.remboursements_devis
  add column stripe_refund_id text;

alter table public.remboursements_devis
  add constraint remboursements_devis_stripe_refund_id_key unique (stripe_refund_id);

commit;

-- Annulation, si besoin (à lancer à la main, jamais automatiquement) :
-- alter table public.remboursements_devis drop constraint remboursements_devis_stripe_refund_id_key;
-- alter table public.remboursements_devis drop column stripe_refund_id;
-- alter table public.remboursements drop constraint remboursements_stripe_refund_id_key;