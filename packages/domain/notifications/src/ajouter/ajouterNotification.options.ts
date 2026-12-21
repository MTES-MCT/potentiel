import type { DateTime } from '@potentiel-domain/common';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

export type AjouterNotificationOptions = {
  domaine: string;
  eventType: string;
  identifiantProjet: IdentifiantProjet.ValueType;
  date: DateTime.ValueType;
};
