export type NotificationCommand = AjouterNotificationCommand | MarquerLueCommand;

import type { AjouterNotificationCommand } from './ajouter/ajouterNotification.command.js';
import type { NotificationAjoutéeEvent } from './ajouter/ajouterNotification.event.js';
import type { ConsulterNombreNotificationsQuery } from './consulter-nombre/consulterNombreNotifications.query.js';
import type { MarquerLueCommand } from './lire/marquerLue.command.js';
import type { NotificationMarquéeLueEvent } from './lire/marquerLue.event.js';
import type { MarquerLueUseCase } from './lire/marquerLue.usecase.js';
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
  MarquerLueCommand,
  MarquerLueUseCase,
  NotificationAjoutéeEvent,
  NotificationMarquéeLueEvent,
};
