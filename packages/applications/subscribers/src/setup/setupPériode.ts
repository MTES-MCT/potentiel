import { PériodeNotificationEmail } from '@potentiel-applications/notifications-email';
import { PériodeProjector } from '@potentiel-applications/projectors';

import { createSubscriptionSetup } from './createSubscriptionSetup.js';

export const setupPériode = () => {
  const période = createSubscriptionSetup('période');

  PériodeProjector.register();
  période.addSubscription<PériodeProjector.SubscriptionEvent, PériodeProjector.Execute>({
    name: 'projector',
    eventType: ['PériodeNotifiée-V1', 'RebuildTriggered'],
    messageType: 'System.Projector.Période',
  });

  PériodeNotificationEmail.register();
  période.addSubscription<
    PériodeNotificationEmail.SubscriptionEvent,
    PériodeNotificationEmail.Execute
  >({
    name: 'notifications-email',
    eventType: ['PériodeNotifiée-V1'],
    messageType: 'System.NotificationEmail.Période',
  });

  return période;
};
