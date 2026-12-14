import type { LoadAggregate } from '@potentiel-domain/core';

import { registerAjouterNotificationCommand } from './ajouter/ajouterNotification.command.js';
import {
  type ConsulterNombreNotificationsQueryDependencies,
  registerConsulterNombreNotificationsQuery,
} from './consulter-nombre/consulterNombreNotifications.query.js';
import {
  type ListerNotificationsDependencies,
  registerListerNotificationsQuery,
} from './lister/listerNotifications.query.js';
import { registerMarquerLuCommand } from './marquer-lu/marquerLu.command.js';
import { registerMarquerLuUseCase } from './marquer-lu/marquerLu.usecase.js';

type NotificationCommandDependencies = { loadAggregate: LoadAggregate };

type NotificationQueriesDependencies = ListerNotificationsDependencies &
  ConsulterNombreNotificationsQueryDependencies;

export const registerNotificationUseCases = ({
  loadAggregate,
}: NotificationCommandDependencies) => {
  registerMarquerLuUseCase();
  registerMarquerLuCommand(loadAggregate);

  registerAjouterNotificationCommand(loadAggregate);
};

export const registerNotificationQueries = (dependencies: NotificationQueriesDependencies) => {
  registerListerNotificationsQuery(dependencies);
  registerConsulterNombreNotificationsQuery(dependencies);
};
