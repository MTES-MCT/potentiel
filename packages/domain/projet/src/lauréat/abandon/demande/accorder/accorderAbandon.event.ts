import type { DateTime, Email } from '@potentiel-domain/common';
import type { DomainEvent } from '@potentiel-domain/core';

import type { IdentifiantProjet } from '#projet';

export type AbandonAccordéEvent = DomainEvent<
  'AbandonAccordé-V1',
  {
    accordéLe: DateTime.RawType;
    accordéPar: Email.RawType;
    identifiantProjet: IdentifiantProjet.RawType;
    réponseSignée: {
      format: string;
    };
    ppaSignalé?: true;
    ppaAnnulé?: true;
    mainlevéeGarantiesFinancièresAccordée?: true;
  }
>;
