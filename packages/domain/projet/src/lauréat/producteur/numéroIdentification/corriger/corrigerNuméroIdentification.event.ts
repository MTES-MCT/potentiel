import type { DateTime, Email } from '@potentiel-domain/common';
import type { DomainEvent } from '@potentiel-domain/core';

import type { NuméroIdentification } from '#lauréat/producteur';
import type { IdentifiantProjet } from '#projet';

export type NuméroIdentificationCorrigéEvent = DomainEvent<
  'NuméroIdentificationCorrigé-V1',
  {
    identifiantProjet: IdentifiantProjet.RawType;
    corrigéLe: DateTime.RawType;
    corrigéPar: Email.RawType;
    numéroIdentification: NuméroIdentification.RawType;
    raison?: string;
    pièceJustificative: {
      format: string;
    };
  }
>;
