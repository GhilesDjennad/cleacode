-- 003 : droits de lecture exacts sur cles_brevetees et cles_ford.
--
-- Partie A (ne change rien dans Supabase, elle l'écrit enfin dans le dépôt) :
--   un visiteur non connecté (anon) lit toutes les colonnes de cles_brevetees
--   SAUF prix_pro. Ces droits existaient déjà en base mais n'étaient écrits
--   nulle part : une base recréée aurait cassé le catalogue public ou exposé
--   prix_pro. Pour ajouter une colonne publique : l'ajouter ici ET dans
--   src/lib/catalogue/colonnes.ts, puis relancer cette partie.
--
-- Partie B (change quelque chose) : cles_ford n'est plus lisible par tout
--   compte connecté, mais seulement par l'admin et par un client actif de
--   type FORD (même règle que verifierAccesPro("FORD") dans le code).
--
-- À exécuter dans l'éditeur SQL de Supabase. Relançable sans danger.

begin;

-- Partie A : anon lit tout sauf prix_pro
revoke all on table public.cles_brevetees from anon;

grant select (
  reference, marque_principale, marque_alternative, modele, prix, type,
  delai_livraison, prerequis, designation, image, created_at,
  supplement_sans_carte, attestations
) on public.cles_brevetees to anon;

-- Partie B : cles_ford réservée à l'admin et aux clients FORD actifs
drop policy if exists "Lecture cles_ford reservee aux clients authentifies"
  on public.cles_ford;
drop policy if exists "cles_ford - lecture admin ou client FORD actif"
  on public.cles_ford;

create policy "cles_ford - lecture admin ou client FORD actif"
  on public.cles_ford
  for select
  to authenticated
  using (
    (select public.est_admin())
    or exists (
      select 1
      from public.clients c
      where c.auth_user_id = (select auth.uid())
        and c.actif
        and 'FORD' = any (c.types_client)
    )
  );

commit;

-- Annulation de la partie B, si besoin (à lancer à la main) :
-- drop policy "cles_ford - lecture admin ou client FORD actif" on public.cles_ford;
-- create policy "Lecture cles_ford reservee aux clients authentifies" on public.cles_ford for select to authenticated using (true);