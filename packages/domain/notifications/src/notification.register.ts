import type { LoadAggregate } from '@potentiel-domain/core';

import { registerAjouterNotificationCommand } from './ajouter/ajouterNotification.command.js';
import {
  type ConsulterNombreNotificationsQueryDependencies,
  registerConsulterNombreNotificationsQuery,
} from './consulter-nombre/consulterNombreNotifications.query.js';
import { registerMarquerLueCommand } from './lire/marquerLue.command.js';
import { registerMarquerLueUseCase } from './lire/marquerLue.usecase.js';
import {
  type ListerNotificationsDependencies,
  registerListerNotificationsQuery,
} from './lister/listerNotifications.query.js';

type NotificationCommandDependencies = { loadAggregate: LoadAggregate };

type NotificationQueriesDependencies = ListerNotificationsDependencies &
  ConsulterNombreNotificationsQueryDependencies;

export const registerNotificationUseCases = ({
  loadAggregate,
}: NotificationCommandDependencies) => {
  registerMarquerLueUseCase();
  registerMarquerLueCommand(loadAggregate);

  registerAjouterNotificationCommand(loadAggregate);
};

export const registerNotificationQueries = (dependencies: NotificationQueriesDependencies) => {
  registerListerNotificationsQuery(dependencies);
  registerConsulterNombreNotificationsQuery(dependencies);
};
