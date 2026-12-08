import { PuissanceNotificationEmail } from '@potentiel-applications/notifications-email';
import { type HistoriqueProjector, PuissanceProjector } from '@potentiel-applications/projectors';
import type { Notification } from '@potentiel-domain/notifications';

import { createSubscriptionSetup } from '../../createSubscriptionSetup.js';

export const setupPuissance = () => {
  const puissance = createSubscriptionSetup('puissance');

  PuissanceProjector.register();
  puissance.addSubscription<PuissanceProjector.SubscriptionEvent, PuissanceProjector.Execute>({
    name: 'projector',
    eventType: [
      'RebuildTriggered',
      'PuissanceImportée-V1',
      'PuissanceModifiée-V1',
      'ChangementPuissanceDemandé-V1',
      'ChangementPuissanceAnnulé-V1',
      'ChangementPuissanceSupprimé-V1',
      'ChangementPuissanceEnregistré-V1',
      'ChangementPuissanceAccordé-V1',
      'ChangementPuissanceRejeté-V1',
    ],
    messageType: 'System.Projector.Lauréat.Puissance',
  });

  PuissanceNotificationEmail.register();
  puissance.addSubscription<
    PuissanceNotificationEmail.SubscriptionEvent,
    PuissanceNotificationEmail.Execute
  >({
    name: 'notifications-email',
    eventType: [
      'PuissanceModifiée-V1',
      'ChangementPuissanceDemandé-V1',
      'ChangementPuissanceAnnulé-V1',
      'ChangementPuissanceSupprimé-V1',
      'ChangementPuissanceAccordé-V1',
      'ChangementPuissanceRejeté-V1',
      'ChangementPuissanceEnregistré-V1',
    ],
    messageType: 'System.NotificationEmail.Lauréat.Puissance',
  });

  puissance.addSubscription<HistoriqueProjector.SubscriptionEvent, HistoriqueProjector.Execute>({
    name: 'history',
    eventType: 'all',
    messageType: 'System.Projector.Historique',
  });

  puissance.addSubscription<Notification.Saga.SubscriptionEvent, Notification.Saga.Execute>({
    name: 'puissance-notif-saga',
    eventType: ['ChangementPuissanceEnregistré-V1'],
    messageType: 'System.Notification.Saga.Execute',
  });

  return puissance;
};
