import type { DateTime, Email } from '@potentiel-domain/common';
import type { DomainEvent } from '@potentiel-domain/core';

import type { IdentifiantProjet } from '#projet';

export type RecoursDésarchivéEvent = DomainEvent<
  'RecoursDésarchivé-V1',
  {
    identifiantProjet: IdentifiantProjet.RawType;
    demandéLe: DateTime.RawType;
    désarchivéLe: DateTime.RawType;
    désarchivéPar: Email.RawType;
  }
>;
