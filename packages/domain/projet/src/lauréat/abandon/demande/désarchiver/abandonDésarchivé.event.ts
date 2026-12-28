import type { DateTime, Email } from '@potentiel-domain/common';
import type { DomainEvent } from '@potentiel-domain/core';

import type { IdentifiantProjet } from '#projet';

export type AbandonDésarchivéEvent = DomainEvent<
  'AbandonDésarchivé-V1',
  {
    identifiantProjet: IdentifiantProjet.RawType;
    désarchivéLe: DateTime.RawType;
    désarchivéPar: Email.RawType;
  }
>;
