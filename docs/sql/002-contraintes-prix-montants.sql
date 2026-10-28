-- 002 : la base refuse les prix et les montants absurdes (0, négatifs).
--
-- À exécuter dans l'éditeur SQL de Supabase. Les données actuelles ont été
-- vérifiées : aucune ligne ne viole ces règles, donc rien à corriger avant.
-- Si un formulaire d'admin envoie un prix <= 0, la base répond désormais
-- par une erreur (code 23514) au lieu d'enregistrer la valeur.

begin;

-- Clés brevetées : prix > 0, supplément >= 0 (ou vide), prix pro > 0 (ou vide)
alter table public.cles_brevetees
  add constraint cles_brevetees_prix_check check (prix > 0),
  add constraint cles_brevetees_supplement_sans_carte_check
    check (supplement_sans_carte is null or supplement_sans_carte >= 0),
  add constraint cles_brevetees_prix_pro_check
    check (prix_pro is null or prix_pro > 0);

-- Clés Ford : prix > 0
alter table public.cles_ford
  add constraint cles_ford_prix_check check (prix > 0);

-- Remboursements : un montant remboursé est toujours positif
alter table public.remboursements
  add constraint remboursements_montant_check check (montant > 0);

alter table public.remboursements_devis
  add constraint remboursements_devis_montant_check check (montant > 0);

-- Factures Ford : un total n'est jamais négatif
alter table public.factures_ford
  add constraint factures_ford_montant_total_check check (montant_total >= 0);

commit;

-- Annulation, si besoin (à lancer à la main, jamais automatiquement) :
-- alter table public.cles_brevetees drop constraint cles_brevetees_prix_check, drop constraint cles_brevetees_supplement_sans_carte_check, drop constraint cles_brevetees_prix_pro_check;
-- alter table public.cles_ford drop constraint cles_ford_prix_check;
-- alter table public.remboursements drop constraint remboursements_montant_check;
-- alter table public.remboursements_devis drop constraint remboursements_devis_montant_check;
-- alter table public.factures_ford drop constraint factures_ford_montant_total_check;