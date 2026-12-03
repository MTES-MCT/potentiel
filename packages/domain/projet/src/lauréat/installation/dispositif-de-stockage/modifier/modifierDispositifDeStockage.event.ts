import type { DateTime, Email } from '@potentiel-domain/common';
import type { DomainEvent } from '@potentiel-domain/core';

import type { DispositifDeStockage } from '#lauréat/installation';
import type { IdentifiantProjet } from '#projet';

export type DispositifDeStockageModifiéEvent = DomainEvent<
  'DispositifDeStockageModifié-V1',
  {
    identifiantProjet: IdentifiantProjet.RawType;
    dispositifDeStockage: DispositifDeStockage.RawType;
    modifiéLe: DateTime.RawType;
    modifiéPar: Email.RawType;
    raison?: string;
    pièceJustificative?: {
      format: string;
    };
  }
>;
