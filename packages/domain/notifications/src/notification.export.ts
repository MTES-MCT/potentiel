export type NotificationCommand = AjouterNotificationCommand | MarquerNotificationLueCommand;

import type { AjouterNotificationCommand } from './ajouter/ajouterNotification.command.js';
import type { NotificationAjoutéeEvent } from './ajouter/ajouterNotification.event.js';
import type { ConsulterNombreNotificationsQuery } from './consulter-nombre/consulterNombreNotifications.query.js';
import type { MarquerNotificationLueCommand } from './lire/marquerLue.command.js';
import type { NotificationMarquéeLueEvent } from './lire/marquerLue.event.js';
import type { MarquerNotificationLueUseCase } from './lire/marquerLue.usecase.js';
import type {
  ListerNotificationsItemReadModel,
  ListerNotificationsQuery,
  ListerNotificationsReadModel,
} from './lister/listerNotifications.query.js';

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
  MarquerNotificationLueCommand,
  MarquerNotificationLueUseCase,
  NotificationAjoutéeEvent,
  NotificationMarquéeLueEvent,
};
