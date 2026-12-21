import type { DateTime } from '@potentiel-domain/common';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

import type { NotificationEventType } from '../saga/notification.saga.js';

export type AjouterNotificationOptions = {
  domaine: string;
  eventType: NotificationEventType;
  identifiantProjet: IdentifiantProjet.ValueType;
  date: DateTime.ValueType;
};
