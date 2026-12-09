import { InstallationNotificationEmail } from '@potentiel-applications/notifications-email';
import {
  type HistoriqueProjector,
  InstallationProjector,
} from '@potentiel-applications/projectors';
import type { Notification } from '@potentiel-domain/notifications';

import { createSubscriptionSetup } from '../../createSubscriptionSetup.js';

export const setupInstallation = () => {
  const installation = createSubscriptionSetup('installation');

  InstallationProjector.register();

  installation.addSubscription<
    InstallationProjector.SubscriptionEvent,
    InstallationProjector.Execute
  >({
    name: 'projector',
    eventType: 'all',
    messageType: 'System.Projector.Lauréat.Installation',
  });

  InstallationNotificationEmail.register();
  installation.addSubscription<
    InstallationNotificationEmail.SubscriptionEvent,
    InstallationNotificationEmail.Execute
  >({
    name: 'notifications-email',
    eventType: [
      'InstallateurModifié-V1',
      'TypologieInstallationModifiée-V1',
      'DispositifDeStockageModifié-V1',
      'ChangementInstallateurEnregistré-V1',
      'ChangementDispositifDeStockageEnregistré-V1',
    ],
    messageType: 'System.NotificationEmail.Lauréat.Installation',
  });

  installation.addSubscription<Notification.Saga.SubscriptionEvent, Notification.Saga.Execute>({
    name: 'installation-notif-saga',
    eventType: [
      'ChangementDispositifDeStockageEnregistré-V1',
      'ChangementInstallateurEnregistré-V1',
    ],
    messageType: 'System.Notification.Saga.Execute',
  });

  installation.addSubscription<HistoriqueProjector.SubscriptionEvent, HistoriqueProjector.Execute>({
    name: 'history',
    eventType: 'all',
    messageType: 'System.Projector.Historique',
  });

  return installation;
};
