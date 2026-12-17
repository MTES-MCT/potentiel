import { NotificationProjector } from '@potentiel-applications/projectors';
import { Notification } from '@potentiel-domain/notifications';

import { createSubscriptionSetup } from './createSubscriptionSetup.js';

export const setupNotification = () => {
  const notification = createSubscriptionSetup('notification');

  Notification.Saga.register();

  NotificationProjector.register();
  notification.addSubscription<
    NotificationProjector.SubscriptionEvent,
    NotificationProjector.Execute
  >({
    name: 'projector',
    eventType: ['RebuildTriggered', 'NotificationAjoutée-V1', 'NotificationMarquéeLue-V1'],
    messageType: 'System.Projector.Notification',
  });

  return notification;
};
