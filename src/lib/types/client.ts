export type Client = {
  id: string;
  numeroClient: string;
  email: string;
  nomSociete?: string;
  adresses?: string[];
  codePostal?: string;
  ville?: string;
  pays?: string;
  telephone?: string;
  portable?: string;
  note?: string;
  typesClient: string[];
  actif: boolean;
  // Date du dernier envoi de l'invitation, tant que le client n'a pas créé son
  // mot de passe ; absente ensuite
  invitationEnvoyeeLe?: string;
  createdAt: string;
};
