import type { AppelOffre } from '@potentiel-domain/appel-offre';
import type { DateTime } from '@potentiel-domain/common';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

import type * as TypeNotification from '../typeNotification.valueType.js';

export type AjouterNotificationApplicationOptions = {
  typeNotification: TypeNotification.ValueType;
  domaine: AppelOffre.DomainesAvecInformationEnregistrée;
  identifiantProjet: IdentifiantProjet.ValueType;
  date: DateTime.ValueType;
};
