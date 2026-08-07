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
  actif: boolean;
  createdAt: string;
};
