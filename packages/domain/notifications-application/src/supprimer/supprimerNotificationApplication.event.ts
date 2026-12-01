import type { DateTime, Email } from '@potentiel-domain/common';
import type { DomainEvent } from '@potentiel-domain/core';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

import type { DomainesAvecChangement } from '../notificationApplication.event.js';
import type * as TypeNotification from '../typeNotification.valueType.js';

export type NotificationApplicationSuppriméeEvent = DomainEvent<
  'NotificationApplicationSupprimée-V1',
  {
    typeNotification: TypeNotification.RawType;
    domaine: DomainesAvecChangement;
    identifiantProjet: IdentifiantProjet.RawType;
    date: DateTime.RawType;
    identifiantUtilisateur: Email.RawType;
  }
>;
