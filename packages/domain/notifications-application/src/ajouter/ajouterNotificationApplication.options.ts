import type { DateTime } from '@potentiel-domain/common';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

import type { DomainesAvecChangement } from '../notificationApplication.event.js';

export type AjouterNotificationApplicationOptions = {
  domaine: DomainesAvecChangement;
  identifiantProjet: IdentifiantProjet.ValueType;
  dateChangement: DateTime.ValueType;
};
