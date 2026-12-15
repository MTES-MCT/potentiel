import type { DateTime, Email } from '@potentiel-domain/common';
import type { DomainEvent } from '@potentiel-domain/core';

import type { IdentifiantProjet } from '#projet';

export type RecoursArchivéEvent = DomainEvent<
  'RecoursArchivé-V1',
  {
    identifiantProjet: IdentifiantProjet.RawType;
    demandéLe: DateTime.RawType;
    archivéLe: DateTime.RawType;
    archivéPar: Email.RawType;
  }
>;
