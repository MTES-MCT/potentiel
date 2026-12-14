import type { DateTime, Email } from '@potentiel-domain/common';
import type { DomainEvent } from '@potentiel-domain/core';
import type { Candidature } from '@potentiel-domain/projet';

import type * as IdentifiantPériode from '../identifiantPériode.valueType.js';

export type ImportPériodeInitiéEvent = DomainEvent<
  'ImportPériodeInitié-V1',
  {
    identifiantPériode: IdentifiantPériode.RawType;

    initiéLe: DateTime.RawType;
    initiéPar: Email.RawType;

    instruction: Array<
      {
        numéroCRE: string;
      } & Candidature.Instruction.RawType
    >;
  }
>;
