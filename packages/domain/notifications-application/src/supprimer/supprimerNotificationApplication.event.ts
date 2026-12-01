import type { DateTime, Email } from '@potentiel-domain/common';
import type { DomainEvent } from '@potentiel-domain/core';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

import type { DomainesAvecChangement } from '../notificationApplication.event.js';

export type NotificationApplicationSuppriméeEvent = DomainEvent<
  'NotificationApplicationSupprimée-V1',
  {
    domaine: DomainesAvecChangement;
    identifiantProjet: IdentifiantProjet.RawType;
    dateChangement: DateTime.RawType;
    identifiantUtilisateur: Email.RawType;
  }
>;
