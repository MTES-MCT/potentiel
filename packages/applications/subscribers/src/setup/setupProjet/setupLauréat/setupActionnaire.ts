import { ActionnaireNotificationEmail } from '@potentiel-applications/notifications-email';
import { ActionnaireProjector, type HistoriqueProjector } from '@potentiel-applications/projectors';
import type { Notification } from '@potentiel-domain/notifications';

import { createSubscriptionSetup } from '../../createSubscriptionSetup.js';

export const setupActionnaire = () => {
  const actionnaire = createSubscriptionSetup('actionnaire');

  ActionnaireProjector.register();
  actionnaire.addSubscription<ActionnaireProjector.SubscriptionEvent, ActionnaireProjector.Execute>(
    {
      name: 'projector',
      eventType: [
        'RebuildTriggered',
        'ActionnaireImporté-V1',
        'ActionnaireModifié-V1',
        'ChangementActionnaireDemandé-V1',
        'ChangementActionnaireAnnulé-V1',
        'ChangementActionnaireSupprimé-V1',
        'ChangementActionnaireEnregistré-V1',
        'ChangementActionnaireAccordé-V1',
        'ChangementActionnaireRejeté-V1',
      ],
      messageType: 'System.Projector.Lauréat.Actionnaire',
    },
  );

  ActionnaireNotificationEmail.register();

  actionnaire.addSubscription<
    ActionnaireNotificationEmail.SubscriptionEvent,
    ActionnaireNotificationEmail.Execute
  >({
    name: 'notifications-email',
    eventType: [
      'ActionnaireModifié-V1',
      'ChangementActionnaireDemandé-V1',
      'ChangementActionnaireAnnulé-V1',
      'ChangementActionnaireSupprimé-V1',
      'ChangementActionnaireAccordé-V1',
      'ChangementActionnaireRejeté-V1',
      'ChangementActionnaireEnregistré-V1',
    ],
    messageType: 'System.NotificationEmail.Lauréat.Actionnaire',
  });

  actionnaire.addSubscription<HistoriqueProjector.SubscriptionEvent, HistoriqueProjector.Execute>({
    name: 'history',
    eventType: 'all',
    messageType: 'System.Projector.Historique',
  });

  actionnaire.addSubscription<Notification.Saga.SubscriptionEvent, Notification.Saga.Execute>({
    name: 'actionnaire-notif-saga',
    eventType: ['ChangementActionnaireEnregistré-V1'],
    messageType: 'System.Notification.Saga.Execute',
  });

  return actionnaire;
};
