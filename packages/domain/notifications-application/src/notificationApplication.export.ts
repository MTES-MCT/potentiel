export type NotificationApplicationCommand =
  | AjouterNotificationApplicationCommand
  | SupprimerNotificationApplicationCommand;

import type { AjouterNotificationApplicationCommand } from './ajouter/ajouterNotificationApplication.command.js';
import type { NotificationApplicationAjoutéeEvent } from './ajouter/ajouterNotificationApplication.event.js';
import type {
  ListerNotificationsApplicationItemReadModel,
  ListerNotificationsApplicationQuery,
  ListerNotificationsApplicationReadModel,
} from './lister/listerNotificationsApplication.query.js';
import type { SupprimerNotificationApplicationCommand } from './supprimer/supprimerNotificationApplication.command.js';
import type { NotificationApplicationSuppriméeEvent } from './supprimer/supprimerNotificationApplication.event.js';
import type { SupprimerNotificationApplicationUseCase } from './supprimer/supprimerNotificationApplication.usecase.js';

export type NotificationApplicationQuery = ListerNotificationsApplicationQuery;

export * from './formatterCléNotification.js';
export type * from './notificationApplication.entity.js';
export type * from './notificationApplication.event.js';
export * from './notificationApplication.register.js';
export * as Saga from './saga/notificationApplication.saga.js';
export * as TypeNotification from './typeNotification.valueType.js';
export type {
  AjouterNotificationApplicationCommand,
  ListerNotificationsApplicationItemReadModel,
  ListerNotificationsApplicationQuery,
  ListerNotificationsApplicationReadModel,
  NotificationApplicationAjoutéeEvent,
  NotificationApplicationSuppriméeEvent,
  SupprimerNotificationApplicationCommand,
  SupprimerNotificationApplicationUseCase,
};
