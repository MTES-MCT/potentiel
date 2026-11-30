import type { Email } from '@potentiel-domain/common';
import type { Role } from '@potentiel-domain/utilisateur';

type StatistiqueConnexion = {
  type: 'connexionUtilisateur';
  données: {
    utilisateur: {
      role: Role.RawType;
      email: Email.RawType;
    };
    provider: string;
    custom?: Record<string, unknown>;
  };
};

type StatistiqueExport = {
  type: 'exportCsv';
  données: {
    typeExport: 'dossierRaccordement' | 'lauréatEnrichi' | 'éliminéEnrichi' | 'détailsFournisseur';
    utilisateur: {
      role: Role.RawType;
      email: Email.RawType;
    };
    nombreLignes: number;
    filtres?: Record<string, string | string[]>;
  };
};

type StatistiqueNouvellesFonctionnalités = {
  type: 'filtres';
  données: {
    utilisateur: {
      role: Role.RawType;
      email: Email.RawType;
    };
  };
};

export type StatistiqueUtilisation =
  | StatistiqueConnexion
  | StatistiqueExport
  | StatistiqueNouvellesFonctionnalités;
