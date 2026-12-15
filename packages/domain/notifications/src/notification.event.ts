import type { NotificationAjoutéeEvent } from './ajouter/ajouterNotification.event.js';
import type { NotificationMarquéeLueEvent } from './lire/marquerLue.event.js';

export type NotificationEvent = NotificationAjoutéeEvent | NotificationMarquéeLueEvent;
