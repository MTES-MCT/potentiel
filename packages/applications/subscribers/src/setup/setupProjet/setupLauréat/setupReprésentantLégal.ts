import { ReprésentantLégalNotificationEmail } from '@potentiel-applications/notifications-email';
import {
  type HistoriqueProjector,
  ReprésentantLégalProjector,
} from '@potentiel-applications/projectors';
import type { Notification } from '@potentiel-domain/notifications';
import { Lauréat } from '@potentiel-domain/projet';

import { createSubscriptionSetup } from '../../createSubscriptionSetup.js';

export const setupReprésentantLégal = () => {
  const représentantLégal = createSubscriptionSetup('représentant-légal');

  Lauréat.ReprésentantLégal.ReprésentantLégalSaga.register();

  ReprésentantLégalProjector.register();
  représentantLégal.addSubscription<
    ReprésentantLégalProjector.SubscriptionEvent,
    ReprésentantLégalProjector.Execute
  >({
    name: 'projector',
    eventType: [
      'RebuildTriggered',
      'ReprésentantLégalImporté-V1',
      'ReprésentantLégalModifié-V1',
      'ChangementReprésentantLégalDemandé-V1',
      'ChangementReprésentantLégalAnnulé-V1',
      'ChangementReprésentantLégalCorrigé-V1',
      'ChangementReprésentantLégalAccordé-V1',
      'ChangementReprésentantLégalRejeté-V1',
      'ChangementReprésentantLégalSupprimé-V1',
      'ChangementReprésentantLégalEnregistré-V1',
    ],
    messageType: 'System.Projector.Lauréat.ReprésentantLégal',
  });

  ReprésentantLégalNotificationEmail.register();
  représentantLégal.addSubscription<
    ReprésentantLégalNotificationEmail.SubscriptionEvent,
    ReprésentantLégalNotificationEmail.Execute
  >({
    name: 'notifications-email',
    eventType: [
      'ReprésentantLégalModifié-V1',
      'ChangementReprésentantLégalDemandé-V1',
      'ChangementReprésentantLégalAnnulé-V1',
      'ChangementReprésentantLégalCorrigé-V1',
      'ChangementReprésentantLégalAccordé-V1',
      'ChangementReprésentantLégalRejeté-V1',
      'ChangementReprésentantLégalEnregistré-V1',
    ],
    messageType: 'System.NotificationEmail.Lauréat.ReprésentantLégal',
  });

  représentantLégal.addSubscription<Notification.Saga.SubscriptionEvent, Notification.Saga.Execute>(
    {
      name: 'représentant-légal-notif-saga',
      eventType: ['ChangementReprésentantLégalEnregistré-V1'],
      messageType: 'System.Notification.Saga.Execute',
    },
  );

  représentantLégal.addSubscription<
    HistoriqueProjector.SubscriptionEvent,
    HistoriqueProjector.Execute
  >({
    name: 'history',
    eventType: 'all',
    messageType: 'System.Projector.Historique',
  });

  return représentantLégal;
};
