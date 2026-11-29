"use client";

import {
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookKey,
  Car,
  ExternalLink,
  FileQuestion,
  FileStack,
  FileText,
  KeyRound,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Megaphone,
  Menu,
  Receipt,
  ShoppingBag,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { lireCompteurs, type CompteursMenu } from "@/lib/admin/compteurs";
import { seDeconnecter } from "@/lib/admin/deconnexion";

type Entree = {
  titre: string;
  // Complète le titre pour les lecteurs d'écran et dans l'infobulle de la
  // barre repliée, là où deux entrées portent le même titre
  precision?: string;
  href: string;
  icone: LucideIcon;
  // Pastille : le compteur à afficher et ce qu'il compte
  aTraiter?: { compteur: keyof CompteursMenu; libelle: string };
};

type Groupe = { titre?: string; pro?: boolean; entrees: Entree[] };

const GROUPES: Groupe[] = [
  { entrees: [{ titre: "Accueil", href: "/admin", icone: LayoutDashboard }] },
  {
    titre: "Clés brevetées",
    entrees: [
      {
        titre: "Commandes",
        precision: "de clés brevetées",
        href: "/admin/commandes",
        icone: ShoppingBag,
        aTraiter: { compteur: "commandes", libelle: "à préparer" },
      },
      {
        titre: "Catalogue",
        precision: "des clés brevetées",
        href: "/admin/catalogue",
        icone: BookKey,
      },
      { titre: "Attestations", href: "/admin/attestations", icone: FileText },
    ],
  },
  {
    titre: "FORD",
    pro: true,
    entrees: [
      {
        titre: "Commandes",
        precision: "FORD",
        href: "/admin/commandes-ford",
        icone: FileStack,
      },
      {
        titre: "Catalogue",
        precision: "FORD",
        href: "/admin/catalogue-ford",
        icone: Car,
      },
      {
        titre: "Factures",
        precision: "FORD",
        href: "/admin/factures-ford",
        icone: Receipt,
      },
    ],
  },
  {
    titre: "Clients",
    entrees: [
      {
        titre: "Demandes de devis",
        href: "/admin/demandes-devis",
        icone: FileQuestion,
        aTraiter: { compteur: "devis", libelle: "à traiter" },
      },
      { titre: "Clients pro", href: "/admin/clients", icone: Users },
    ],
  },
];

const ANNONCE: Entree = {
  titre: "Annonce du site",
  href: "/admin/annonce",
  icone: Megaphone,
};

// Délai minimal entre deux lectures des compteurs au retour sur l'onglet
const DELAI_RELECTURE = 30_000;

// Page en cours : fond, texte plus marqué et barre bleue à gauche
const CLASSES_LIEN =
  "relative text-sidebar-foreground/80 before:absolute before:inset-y-1.5 before:left-0 before:w-0.75 before:rounded-full before:bg-sidebar-primary before:opacity-0 before:transition-opacity data-active:before:opacity-100";

// Bouton à icône sur le fond sombre de la barre
const CLASSES_BOUTON =
  "shrink-0 text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:border-sidebar-ring focus-visible:ring-sidebar-ring/50";

type AdminSidebarProps = {
  email: string;
  // Lus par le layout ; null si la lecture a échoué
  compteurs: CompteursMenu | null;
};

export function AdminSidebar({
  email,
  compteurs: compteursDuLayout,
}: AdminSidebarProps) {
  const chemin = usePathname();
  const compteurs = useCompteursAJour(compteursDuLayout, chemin);
  const { setOpenMobile } = useSidebar();

  // Sur mobile, la barre s'ouvre par-dessus la page : elle se referme dès qu'on
  // choisit une page
  const fermerSurMobile = () => setOpenMobile(false);

  return (
    <Sidebar collapsible="icon">
      <nav
        aria-label="Menu de l'administration"
        className="flex min-h-0 flex-1 flex-col"
      >
        <EnTete onNaviguer={fermerSurMobile} />

        <SidebarContent>
          {GROUPES.map((groupe) => (
            <SidebarGroup key={groupe.titre ?? "accueil"}>
              {groupe.titre ? (
                <SidebarGroupLabel>
                  {groupe.titre}
                  {groupe.pro ? (
                    <span className="ml-1.5 rounded-sm bg-sidebar-accent px-1.5 leading-5 text-sidebar-accent-foreground">
                      Pro
                    </span>
                  ) : null}
                </SidebarGroupLabel>
              ) : null}
              <SidebarGroupContent>
                <SidebarMenu>
                  {groupe.entrees.map((entree) => (
                    <LienMenu
                      key={entree.href}
                      entree={entree}
                      actif={estActif(entree.href, chemin)}
                      nombre={
                        entree.aTraiter
                          ? compteurs?.[entree.aTraiter.compteur]
                          : null
                      }
                      onNaviguer={fermerSurMobile}
                    />
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}

          {/* Le site public, en bas de la barre */}
          <SidebarGroup className="mt-auto">
            <SidebarGroupContent>
              <SidebarMenu>
                <LienMenu
                  entree={ANNONCE}
                  actif={estActif(ANNONCE.href, chemin)}
                  onNaviguer={fermerSurMobile}
                />
                <SidebarMenuItem>
                  <SidebarMenuButton
                    tooltip="Voir le site (nouvel onglet)"
                    render={
                      <a href="/" target="_blank" rel="noopener noreferrer" />
                    }
                    className={CLASSES_LIEN}
                  >
                    <ExternalLink aria-hidden="true" />
                    <span>
                      Voir le site
                      <span className="sr-only"> (nouvel onglet)</span>
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <PiedDeBarre email={email} />
      </nav>
      <SidebarRail
        aria-label="Réduire ou déplier le menu"
        title="Réduire ou déplier le menu"
      />
    </Sidebar>
  );
}

// Bande du haut, sur mobile : ouvre la barre, qui s'affiche alors en panneau
export function BoutonOuvrirMenu() {
  const { setOpenMobile } = useSidebar();
  return (
    <Button variant="ghost" onClick={() => setOpenMobile(true)}>
      <Menu aria-hidden="true" />
      Menu
    </Button>
  );
}

// /admin/commandes/123 garde « Commandes » actif ; « Accueil » ne l'est que sur /admin
function estActif(href: string, chemin: string) {
  if (href === "/admin") return chemin === href;
  return chemin === href || chemin.startsWith(`${href}/`);
}

function EnTete({ onNaviguer }: { onNaviguer: () => void }) {
  return (
    <SidebarHeader className="flex-row items-center group-data-[collapsible=icon]:flex-col">
      <SidebarMenu className="flex-1">
        <SidebarMenuItem>
          <SidebarMenuButton
            size="lg"
            render={<Link href="/admin" onClick={onNaviguer} />}
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
              <KeyRound aria-hidden="true" />
            </span>
            <span className="grid leading-tight">
              <span className="font-semibold">Cleacode</span>
              <span className="text-xs text-sidebar-foreground/70">
                Administration
              </span>
            </span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
      <BoutonBarre />
    </SidebarHeader>
  );
}

// Sur ordinateur, replie la barre en icônes ou la déplie (aussi avec Ctrl+B,
// et le choix est gardé). Sur mobile, ferme le panneau.
function BoutonBarre() {
  const { isMobile, state, setOpenMobile } = useSidebar();

  if (isMobile) {
    return (
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setOpenMobile(false)}
        className={CLASSES_BOUTON}
      >
        <X aria-hidden="true" />
        <span className="sr-only">Fermer le menu</span>
      </Button>
    );
  }

  const libelle = state === "expanded" ? "Réduire le menu" : "Déplier le menu";
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <SidebarTrigger aria-label={libelle} className={CLASSES_BOUTON} />
        }
      />
      <TooltipContent side="right">{libelle} (Ctrl+B)</TooltipContent>
    </Tooltip>
  );
}

type LienMenuProps = {
  entree: Entree;
  actif: boolean;
  // Le compteur de l'entrée ; null s'il n'a pas pu être lu
  nombre?: number | null;
  onNaviguer: () => void;
};

function LienMenu({ entree, actif, nombre, onNaviguer }: LienMenuProps) {
  const { titre, precision, href, icone: Icone, aTraiter } = entree;
  // Rien à signaler à zéro : la pastille n'apparaît que s'il y a du travail
  const enAttente = aTraiter && nombre ? `${nombre} ${aTraiter.libelle}` : null;
  // Le nom lu par les lecteurs d'écran et affiché dans l'infobulle de la barre
  // repliée : « Commandes de clés brevetées, 2 à préparer »
  const nomComplet = precision ? `${titre} ${precision}` : titre;
  const nomLu = enAttente ? `${nomComplet}, ${enAttente}` : nomComplet;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={actif}
        tooltip={nomLu}
        render={
          <Link
            href={href}
            aria-label={nomLu === titre ? undefined : nomLu}
            aria-current={actif ? "page" : undefined}
            onClick={onNaviguer}
          />
        }
        className={CLASSES_LIEN}
      >
        <span className="relative flex shrink-0">
          <Icone aria-hidden="true" />
          {/* Barre repliée : la pastille chiffrée est masquée, un point la remplace */}
          {enAttente ? (
            <span
              aria-hidden="true"
              className="absolute -top-1 -right-1 hidden size-2 rounded-full bg-sidebar-primary ring-2 ring-sidebar group-data-[collapsible=icon]:block"
            />
          ) : null}
        </span>
        <span>{titre}</span>
      </SidebarMenuButton>
      {enAttente && nombre ? (
        <SidebarMenuBadge
          aria-hidden="true"
          className="rounded-full bg-sidebar-primary px-1.5 text-sidebar-primary-foreground"
        >
          {nombre > 99 ? "99+" : nombre}
        </SidebarMenuBadge>
      ) : null}
    </SidebarMenuItem>
  );
}

function PiedDeBarre({ email }: { email: string }) {
  const [etat, deconnecter, enCours] = useActionState(seDeconnecter, null);

  useEffect(() => {
    if (etat?.erreur) toast.error(etat.erreur);
  }, [etat]);

  return (
    <SidebarFooter className="border-t border-sidebar-border">
      {email ? (
        <div className="flex min-w-0 items-center gap-2 px-2 py-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-sm font-semibold"
          >
            {email.charAt(0).toUpperCase()}
          </span>
          <p
            title={email}
            className="min-w-0 truncate text-sm text-sidebar-foreground/80 group-data-[collapsible=icon]:hidden"
          >
            <span className="sr-only">Connecté avec </span>
            {email}
          </p>
        </div>
      ) : null}
      <SidebarMenu>
        <SidebarMenuItem>
          <form action={deconnecter}>
            {/* disabled passe par render : avec une infobulle, SidebarMenuButton le
                donnerait à l'infobulle (qu'il désactive) et non au bouton */}
            <SidebarMenuButton
              render={<button type="submit" disabled={enCours} />}
              tooltip="Se déconnecter"
              className="text-sidebar-foreground/80 disabled:opacity-100"
            >
              {enCours ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : (
                <LogOut aria-hidden="true" />
              )}
              <span>{enCours ? "Déconnexion…" : "Se déconnecter"}</span>
            </SidebarMenuButton>
          </form>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  );
}

// Le layout ne lit les compteurs qu'au chargement de l'administration : la
// barre les relit après chaque changement de page et au retour sur l'onglet,
// pour que les pastilles suivent ce que l'admin vient de traiter.
function useCompteursAJour(
  compteursDuLayout: CompteursMenu | null,
  chemin: string,
) {
  const [compteurs, setCompteurs] = useState(compteursDuLayout);

  // Nouveau rendu du layout (router.refresh) : ses chiffres sont les plus récents
  const [dernierDuLayout, setDernierDuLayout] = useState(compteursDuLayout);
  if (compteursDuLayout !== dernierDuLayout) {
    setDernierDuLayout(compteursDuLayout);
    setCompteurs(compteursDuLayout);
  }

  const derniereDemande = useRef(0);
  const lusA = useRef(0);

  const relire = useCallback(async () => {
    const numero = ++derniereDemande.current;
    lusA.current = Date.now();
    try {
      const frais = await lireCompteurs();
      // Une réponse arrivée après une plus récente ne la remplace pas
      if (frais && numero === derniereDemande.current) setCompteurs(frais);
    } catch {
      // Réseau coupé : les pastilles gardent leurs derniers chiffres
    }
  }, []);

  const cheminLu = useRef(chemin);
  useEffect(() => {
    if (chemin === cheminLu.current) return;
    cheminLu.current = chemin;
    void relire();
  }, [chemin, relire]);

  useEffect(() => {
    lusA.current = Date.now();
    const auRetour = () => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lusA.current > DELAI_RELECTURE
      ) {
        void relire();
      }
    };
    document.addEventListener("visibilitychange", auRetour);
    return () => document.removeEventListener("visibilitychange", auRetour);
  }, [relire]);

  return compteurs;
}
