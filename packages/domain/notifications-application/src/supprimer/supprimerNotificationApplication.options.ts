import type { DateTime } from '@potentiel-domain/common';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

import type { NotificationApplicationSuppriméeEvent } from './supprimerNotificationApplication.event.js';

export type SupprimerNotificationApplicationOptions = {
  domaine: NotificationApplicationSuppriméeEvent['payload']['domaine'];
  identifiantProjet: IdentifiantProjet.ValueType;
  dateChangement: DateTime.ValueType;
};
