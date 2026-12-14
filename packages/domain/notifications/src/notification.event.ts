import type { NotificationAjoutéeEvent } from './ajouter/ajouterNotification.event.js';
import type { NotificationMarquéeLueEvent } from './marquer-lu/marquerLu.event.js';

export type NotificationEvent = NotificationAjoutéeEvent | NotificationMarquéeLueEvent;
