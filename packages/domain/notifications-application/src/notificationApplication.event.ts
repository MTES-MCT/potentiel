import type { NotificationApplicationAjoutéeEvent } from './ajouter/ajouterNotificationApplication.event.js';
import type { NotificationApplicationSuppriméeEvent } from './supprimer/supprimerNotificationApplication.event.js';

export type NotificationApplicationEvent =
  | NotificationApplicationAjoutéeEvent
  | NotificationApplicationSuppriméeEvent;
