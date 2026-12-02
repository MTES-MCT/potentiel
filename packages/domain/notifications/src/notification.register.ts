import type { LoadAggregate } from '@potentiel-domain/core';

import { registerAjouterNotificationCommand } from './ajouter/ajouterNotification.command.js';
import {
  type ListerNotificationsDependencies,
  registerListerNotificationsQuery,
} from './lister/listerNotifications.query.js';
import { registerSupprimerNotificationCommand } from './supprimer/supprimerNotification.command.js';
import { registerSupprimerNotificationUseCase } from './supprimer/supprimerNotification.usecase.js';

type NotificationCommandDependencies = { loadAggregate: LoadAggregate };

type NotificationQueriesDependencies = ListerNotificationsDependencies;

export const registerNotificationUseCases = ({
  loadAggregate,
}: NotificationCommandDependencies) => {
  registerSupprimerNotificationUseCase();
  registerSupprimerNotificationCommand(loadAggregate);

  registerAjouterNotificationCommand(loadAggregate);
};

export const registerNotificationQueries = (dependencies: NotificationQueriesDependencies) => {
  registerListerNotificationsQuery(dependencies);
};
