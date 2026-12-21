import type { DateTime, Email } from '@potentiel-domain/common';
import type { Entity } from '@potentiel-domain/entity';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

import type { NotificationEventType } from './saga/notification.saga.js';

export type NotificationEntity = Entity<
  'notification',
  {
    typeNotification: 'information-enregistrée';
    domaine: string;
    eventType: NotificationEventType;
    identifiantUtilisateur: Email.RawType;
    identifiantProjet: IdentifiantProjet.RawType;
    date: DateTime.RawType;
    estLue?: true;
  }
>;
