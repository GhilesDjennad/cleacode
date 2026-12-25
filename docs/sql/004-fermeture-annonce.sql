-- 004 : dates de fermeture de la boutique, dans l'annonce du site.
--
-- À exécuter dans l'éditeur SQL de Supabase, AVANT de lancer le code qui les
-- utilise. N'efface rien : l'annonce actuelle garde son message, sans dates.

begin;

-- Premier et dernier jours fermés : les deux, ou aucun
alter table public.annonce_site
  add column ferme_du date,
  add column ferme_au date,
  add constraint annonce_site_fermeture_check check (
    (ferme_du is null and ferme_au is null)
    or (ferme_du is not null and ferme_au is not null and ferme_du <= ferme_au)
  );

-- Mêmes droits que « actif » et « message » : tout le monde lit, et seul un
-- compte connecté modifie (la règle RLS en place le réserve à l'admin)
grant select (ferme_du, ferme_au) on public.annonce_site to anon, authenticated;
grant update (ferme_du, ferme_au) on public.annonce_site to authenticated;

commit;

-- L'API de Supabase relit les colonnes de la table
notify pgrst, 'reload schema';