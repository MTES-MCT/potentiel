export type NotificationCommand = AjouterNotificationCommand | MarquerLuCommand;

import type { AjouterNotificationCommand } from './ajouter/ajouterNotification.command.js';
import type { NotificationAjoutéeEvent } from './ajouter/ajouterNotification.event.js';
import type { ConsulterNombreNotificationsQuery } from './consulter-nombre/consulterNombreNotifications.query.js';
import type {
  ListerNotificationsItemReadModel,
  ListerNotificationsQuery,
  ListerNotificationsReadModel,
} from './lister/listerNotifications.query.js';
import type { MarquerLuCommand } from './marquer-lu/marquerLu.command.js';
import type { NotificationMarquéeLueEvent } from './marquer-lu/marquerLu.event.js';
import type { MarquerLuUseCase } from './marquer-lu/marquerLu.usecase.js';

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
  MarquerLuCommand,
  MarquerLuUseCase,
  NotificationAjoutéeEvent,
  NotificationMarquéeLueEvent,
};
