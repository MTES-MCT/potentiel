export type NotificationCommand = AjouterNotificationCommand | SupprimerNotificationCommand;

import type { AjouterNotificationCommand } from './ajouter/ajouterNotification.command.js';
import type { NotificationAjoutéeEvent } from './ajouter/ajouterNotification.event.js';
import type { ConsulterNombreNotificationsQuery } from './consulter-nombre/consulterNombreNotifications.query.js';
import type {
  ListerNotificationsItemReadModel,
  ListerNotificationsQuery,
  ListerNotificationsReadModel,
} from './lister/listerNotifications.query.js';
import type { SupprimerNotificationCommand } from './supprimer/supprimerNotification.command.js';
import type { NotificationSuppriméeEvent } from './supprimer/supprimerNotification.event.js';
import type { SupprimerNotificationUseCase } from './supprimer/supprimerNotification.usecase.js';

export type NotificationQuery = ListerNotificationsQuery | ConsulterNombreNotificationsQuery;

export type * from './notification.entity.js';
export type * from './notification.event.js';
export * from './notification.register.js';
export * as Saga from './saga/notification.saga.js';
export type {
  AjouterNotificationCommand,
  ConsulterNombreNotificationsQuery,
  ListerNotificationsItemReadModel,
  ListerNotificationsQuery,
  ListerNotificationsReadModel,
  NotificationAjoutéeEvent,
  NotificationSuppriméeEvent,
  SupprimerNotificationCommand,
  SupprimerNotificationUseCase,
};
