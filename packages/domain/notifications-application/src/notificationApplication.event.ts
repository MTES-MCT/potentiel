import type { AppelOffre } from '@potentiel-domain/appel-offre';

import type { NotificationApplicationAjoutéeEvent } from './ajouter/ajouterNotificationApplication.event.js';
import type { NotificationApplicationSuppriméeEvent } from './supprimer/supprimerNotificationApplication.event.js';

export type DomainesAvecChangement = AppelOffre.DomainesAvecInformationEnregistrée;

export type NotificationApplicationEvent =
  | NotificationApplicationAjoutéeEvent
  | NotificationApplicationSuppriméeEvent;
