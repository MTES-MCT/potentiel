import type { DateTime, Email } from '@potentiel-domain/common';
import type { DomainEvent } from '@potentiel-domain/core';
import type { Role } from '@potentiel-domain/utilisateur';

import type { IdentifiantProjet } from '#projet';

export type PowerPurchaseAgreementSignaléEvent = DomainEvent<
  'PowerPurchaseAgreementSignalé-V1',
  {
    identifiantProjet: IdentifiantProjet.RawType;
    signaléLe: DateTime.RawType;
    signaléPar: Email.RawType;
    rôleUtilisateur: Role.RawType;
  }
>;
