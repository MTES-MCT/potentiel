import type { DateTime, Email } from '@potentiel-domain/common';
import type { Entity } from '@potentiel-domain/entity';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

import type { DomainesAvecChangement } from './notificationApplication.event.js';
import type * as TypeNotification from './typeNotification.valueType.js';

export type NotificationApplicationEntity = Entity<
  'notification-application',
  {
    typeNotification: TypeNotification.RawType;
    domaine: DomainesAvecChangement;
    identifiantUtilisateur: Email.RawType;
    identifiantProjet: IdentifiantProjet.RawType;
    date: DateTime.RawType;
  }
>;
