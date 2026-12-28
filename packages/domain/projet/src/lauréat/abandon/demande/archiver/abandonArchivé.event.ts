import type { DateTime, Email } from '@potentiel-domain/common';
import type { DomainEvent } from '@potentiel-domain/core';

import type { IdentifiantProjet } from '#projet';

export type AbandonArchivéEvent = DomainEvent<
  'AbandonArchivé-V1',
  {
    identifiantProjet: IdentifiantProjet.RawType;
    archivéLe: DateTime.RawType;
    archivéPar: Email.RawType;
  }
>;
