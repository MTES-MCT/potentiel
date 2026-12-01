import type { DateTime, Email } from '@potentiel-domain/common';
import type { Entity } from '@potentiel-domain/entity';

import type { IdentifiantProjet } from '#projet';

export type AchèvementEntity = Entity<
  'achèvement',
  {
    identifiantProjet: IdentifiantProjet.RawType;

    estAchevé: boolean;

    prévisionnel: {
      date: DateTime.RawType;
      aBénéficiéDuDélaiCDC2022?: boolean;
    };

    initiation?: {
      initiéLe: DateTime.RawType;
      initiéPar: Email.RawType;
    };

    réel?: {
      date: DateTime.RawType;
      attestationConformité?: { format: string; transmiseLe: DateTime.RawType };
      rapportAssocié?: { format: string; transmisLe: DateTime.RawType };
      preuveTransmissionAuCocontractant?: { format: string; transmiseLe: DateTime.RawType };
      dernièreMiseÀJour: {
        date: DateTime.RawType;
        utilisateur: Email.RawType;
      };
    };
  }
>;
