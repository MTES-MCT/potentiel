import type { LoadAggregate } from '@potentiel-domain/core';

import { registerAjouterNotificationApplicationCommand } from './ajouter/ajouterNotificationApplication.command.js';
import {
  type ListerNotificationsApplicationDependencies,
  registerListerNotificationsApplicationQuery,
} from './lister/listerNotificationsApplication.query.js';
import { registerSupprimerNotificationApplicationCommand } from './supprimer/supprimerNotificationApplication.command.js';
import { registerSupprimerNotificationApplicationUseCase } from './supprimer/supprimerNotificationApplication.usecase.js';

type NotificationApplicationCommandDependencies = { loadAggregate: LoadAggregate };

type NotificationApplicationQueriesDependencies = ListerNotificationsApplicationDependencies;

export const registerNotificationApplicationUseCases = ({
  loadAggregate,
}: NotificationApplicationCommandDependencies) => {
  registerSupprimerNotificationApplicationUseCase();
  registerSupprimerNotificationApplicationCommand(loadAggregate);

  registerAjouterNotificationApplicationCommand(loadAggregate);
};

export const registerNotificationApplicationQueries = (
  dependencies: NotificationApplicationQueriesDependencies,
) => {
  registerListerNotificationsApplicationQuery(dependencies);
};
