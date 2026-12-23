"use client";

import { memo, type MouseEvent } from "react";
import { ChevronRight } from "lucide-react";
import {
  aAccesFord,
  localite,
  moisAnnee,
  nomAffiche,
  telephoneLisible,
} from "@/lib/admin/fichesClients";
import type { ClientIndexe } from "@/lib/admin/filtresClients";
import type { Client } from "@/lib/types/client";
import { cn } from "@/lib/utils";

type Props = {
  clients: ClientIndexe[];
  // Le client qui vient d'être enregistré ou invité (id ou e-mail)
  recent: string | null;
  // L'adresse du panneau du client : le lien s'ouvre aussi dans un nouvel onglet
  adresseDe: (id: string) => string;
  onOuvrir: (id: string) => void;
};

// Tableau quand la page est assez large (requête de conteneur), cartes sinon.
// La liste n'est redessinée que si elle change.
export const ListeClients = memo(function ListeClients(props: Props) {
  return (
    <>
      <Tableau {...props} />
      <Cartes {...props} />
    </>
  );
});

function estRecent(client: Client, recent: string | null) {
  return (
    recent !== null &&
    (String(client.id) === recent || client.email.toLowerCase() === recent)
  );
}

function Tableau({ clients, recent, adresseDe, onOuvrir }: Props) {
  return (
    // overflow-clip et non overflow-hidden : l'en-tête reste collé en haut au défilement
    <div className="hidden overflow-clip rounded-xl border bg-card shadow-xs @4xl/clients:block">
      <table className="w-full table-fixed text-sm">
        <caption className="sr-only">Clients pro</caption>
        <thead className="sticky top-0 z-10 border-b bg-muted text-left text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="w-[36%] py-3 pr-3 pl-4 font-medium">
              Client
            </th>
            <th scope="col" className="w-[30%] px-3 py-3 font-medium">
              Contact
            </th>
            <th scope="col" className="px-3 py-3 font-medium">
              Localité
            </th>
            <th scope="col" className="w-36 px-3 py-3 font-medium">
              Client depuis
            </th>
            <th scope="col" className="w-10">
              <span className="sr-only">Ouvrir</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {clients.map(({ client }) => (
            <tr
              key={client.id}
              data-recent={estRecent(client, recent) || undefined}
              className="group border-b align-middle transition-colors duration-700 last:border-0 hover:bg-muted/40 has-[a:focus-visible]:bg-muted/40 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-ring data-recent:bg-primary/10"
            >
              <td className="relative py-3 pr-3 pl-4">
                <LienClient
                  client={client}
                  href={adresseDe(String(client.id))}
                  onOuvrir={onOuvrir}
                  // Le lien couvre toute la rangée (rognée par le cadre du tableau)
                  className="after:absolute after:inset-y-0 after:left-0 after:w-screen"
                />
              </td>
              <td className="px-3 py-3">
                <span className="block truncate">{client.email}</span>
                <Telephone client={client} />
              </td>
              <td className="px-3 py-3">
                <Localite client={client} />
              </td>
              <td className="px-3 py-3 whitespace-nowrap text-muted-foreground tabular-nums">
                {moisAnnee(client.createdAt) ?? "—"}
              </td>
              <td className="py-3 pr-4 text-muted-foreground">
                <ChevronRight
                  className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Cartes({ clients, recent, adresseDe, onOuvrir }: Props) {
  return (
    <ul className="flex flex-col gap-3 @4xl/clients:hidden">
      {clients.map(({ client }) => {
        const lieu = localite(client);
        return (
          <li
            key={client.id}
            data-recent={estRecent(client, recent) || undefined}
            className="relative rounded-xl border bg-card p-4 shadow-xs transition-colors duration-700 hover:bg-muted/40 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring data-recent:bg-primary/10"
          >
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <LienClient
                  client={client}
                  href={adresseDe(String(client.id))}
                  onOuvrir={onOuvrir}
                  className="after:absolute after:inset-0 after:rounded-xl"
                />
                <div className="mt-2 flex flex-col gap-0.5 text-sm">
                  <span className="truncate">{client.email}</span>
                  {lieu ? (
                    <span className="truncate text-muted-foreground">
                      {lieu}
                    </span>
                  ) : null}
                </div>
              </div>
              <ChevronRight
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

type PropsLien = {
  client: Client;
  href: string;
  onOuvrir: (id: string) => void;
  className: string;
};

// Un vrai lien : Ctrl+clic ou clic du milieu ouvre le client dans un nouvel
// onglet ; un clic simple ouvre le panneau sans recharger la page
function LienClient({ client, href, onOuvrir, className }: PropsLien) {
  const id = String(client.id);
  function ouvrir(evenement: MouseEvent<HTMLAnchorElement>) {
    const modifie =
      evenement.metaKey ||
      evenement.ctrlKey ||
      evenement.shiftKey ||
      evenement.altKey;
    if (evenement.button !== 0 || modifie) return;
    evenement.preventDefault();
    onOuvrir(id);
  }
  return (
    <a
      href={href}
      onClick={ouvrir}
      data-client={id}
      className={cn("block min-w-0 outline-none", className)}
    >
      <span className="flex min-w-0 items-center gap-2">
        <span
          className={cn(
            "truncate font-medium",
            !client.nomSociete?.trim() && "text-muted-foreground",
          )}
        >
          {nomAffiche(client)}
        </span>
        <Etiquettes client={client} />
      </span>
      <span className="block truncate text-sm text-muted-foreground tabular-nums">
        N°&nbsp;{client.numeroClient}
      </span>
    </a>
  );
}

// Seules les exceptions sont signalées : un compte suspendu, une invitation
// sans réponse, l'accès FORD
function Etiquettes({ client }: { client: Client }) {
  const ford = aAccesFord(client);
  const enAttente = client.actif && Boolean(client.invitationEnvoyeeLe);
  if (client.actif && !enAttente && !ford) return null;
  return (
    <>
      {client.actif ? null : (
        <span className="inline-flex h-5 shrink-0 items-center rounded-full bg-destructive/10 px-2 text-xs font-medium text-destructive">
          Suspendu
        </span>
      )}
      {enAttente ? (
        <span className="inline-flex h-5 shrink-0 items-center rounded-full bg-muted px-2 text-xs font-medium text-muted-foreground">
          Invité
        </span>
      ) : null}
      {ford ? (
        <span className="inline-flex h-5 shrink-0 items-center rounded-full border px-2 text-xs font-medium">
          FORD
        </span>
      ) : null}
    </>
  );
}

function Telephone({ client }: { client: Client }) {
  const numero = client.telephone?.trim() || client.portable?.trim();
  if (!numero) return null;
  return (
    <span className="block truncate text-muted-foreground tabular-nums">
      {telephoneLisible(numero)}
    </span>
  );
}

function Localite({ client }: { client: Client }) {
  const lieu = localite(client);
  return lieu ? (
    <span className="line-clamp-2">{lieu}</span>
  ) : (
    <span className="text-muted-foreground">
      <span aria-hidden="true">—</span>
      <span className="sr-only">Adresse non renseignée</span>
    </span>
  );
}
