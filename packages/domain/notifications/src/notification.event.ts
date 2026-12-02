import type { NotificationAjoutéeEvent } from './ajouter/ajouterNotification.event.js';
import type { NotificationSuppriméeEvent } from './supprimer/supprimerNotification.event.js';

export type NotificationEvent = NotificationAjoutéeEvent | NotificationSuppriméeEvent;
