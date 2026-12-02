import type { AppelOffre } from '@potentiel-domain/appel-offre';
import type { DateTime } from '@potentiel-domain/common';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

export type SupprimerNotificationApplicationOptions = {
  domaine: AppelOffre.DomainesAvecInformationEnregistrée;
  identifiantProjet: IdentifiantProjet.ValueType;
  date: DateTime.ValueType;
};
