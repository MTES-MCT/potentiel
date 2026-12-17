import type { LoadAggregate } from '@potentiel-domain/core';

import { registerAjouterNotificationCommand } from './ajouter/ajouterNotification.command.js';
import {
  type ConsulterNombreNotificationsQueryDependencies,
  registerConsulterNombreNotificationsQuery,
} from './consulter-nombre/consulterNombreNotifications.query.js';
import { registerMarquerNotificationLueCommand } from './lire/marquerLue.command.js';
import { registerMarquerNotificationLueUseCase } from './lire/marquerLue.usecase.js';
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
  registerMarquerNotificationLueUseCase();
  registerMarquerNotificationLueCommand(loadAggregate);

  registerAjouterNotificationCommand(loadAggregate);
};

export const registerNotificationQueries = (dependencies: NotificationQueriesDependencies) => {
  registerListerNotificationsQuery(dependencies);
  registerConsulterNombreNotificationsQuery(dependencies);
};
