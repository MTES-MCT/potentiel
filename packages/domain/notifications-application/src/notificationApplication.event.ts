import type { NotificationApplicationAjoutéeEvent } from './ajouter/ajouterNotificationApplication.event.js';
import type { NotificationApplicationSuppriméeEvent } from './supprimer/supprimerNotificationApplication.event.js';

export type DomainesAvecChangement =
  | 'fournisseur'
  | 'producteur'
  | 'nature-de-l-exploitation'
  | 'installateur'
  | 'dispositif-de-stockage'
  | 'nom-projet'
  | 'actionnaire'
  | 'puissance'
  | 'représentant-légal';

export type NotificationApplicationEvent =
  | NotificationApplicationAjoutéeEvent
  | NotificationApplicationSuppriméeEvent;
