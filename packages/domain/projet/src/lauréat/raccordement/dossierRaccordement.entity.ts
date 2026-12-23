import type { DateTime, Email } from '@potentiel-domain/common';
import type { Entity } from '@potentiel-domain/entity';

export type DocumentRaccordementSubEntity = {
  dateSignature: string;
  document: {
    format: string;
  };
};

export type DossierRaccordement = {
  identifiantGestionnaireRéseau: string;
  identifiantProjet: string;

  référence: string;
  demandeComplèteRaccordement?: {
    dateQualification?: DateTime.RawType;
    accuséRéception?: { format: string };
    transmiseLe?: DateTime.RawType;
    transmisePar?: Email.RawType;
  };
  propositionTechniqueEtFinancière?: DocumentRaccordementSubEntity;
  conventionDeRaccordement?: DocumentRaccordementSubEntity;
  conventionDeRaccordementDirecte?: DocumentRaccordementSubEntity;
  miseEnService?: {
    dateMiseEnService: DateTime.RawType;
    transmiseLe: DateTime.RawType;
    transmisePar?: Email.RawType;
  };
  miseÀJourLe: DateTime.RawType;
  estComplet: boolean;
};

export type DossierRaccordementEntity = Entity<'dossier-raccordement', DossierRaccordement>;
