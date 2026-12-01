import type { DateTime } from '@potentiel-domain/common';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

import type { DomainesAvecChangement } from '../notificationApplication.event.js';
import type * as TypeNotification from '../typeNotification.valueType.js';

export type SupprimerNotificationApplicationOptions = {
  typeNotification: TypeNotification.ValueType;
  domaine: DomainesAvecChangement;
  identifiantProjet: IdentifiantProjet.ValueType;
  date: DateTime.ValueType;
};
