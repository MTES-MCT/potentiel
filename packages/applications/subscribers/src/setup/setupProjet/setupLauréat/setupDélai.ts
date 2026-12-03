import { DélaiNotificationEmail } from '@potentiel-applications/notifications-email';
import { DélaiProjector, type HistoriqueProjector } from '@potentiel-applications/projectors';

import { createSubscriptionSetup } from '../../createSubscriptionSetup.js';

export const setupDélai = () => {
  const délai = createSubscriptionSetup('délai');

  DélaiProjector.registerDélaiProjectors();
  délai.addSubscription<DélaiProjector.SubscriptionEvent, DélaiProjector.Execute>({
    name: 'projector',
    eventType: [
      'RebuildTriggered',
      'DélaiDemandé-V1',
      'DélaiDemandé-V2',
      'DemandeDélaiAnnulée-V1',
      'DemandeDélaiAnnulée-V2',
      'DemandeDélaiPasséeEnInstruction-V1',
      'DemandeDélaiPasséeEnInstruction-V2',
      'DemandeDélaiRejetée-V1',
      'DemandeDélaiRejetée-V2',
      'DélaiAccordé-V1',
      'DélaiAccordé-V2',
      'DemandeDélaiCorrigée-V1',
      'DemandeDélaiCorrigée-V2',
      'DemandeDélaiSupprimée-V1',
      'DemandeDélaiSupprimée-V2',
    ],
    messageType: 'System.Projector.Lauréat.Délai',
  });

  DélaiNotificationEmail.registerDélaiNotifications();
  délai.addSubscription<DélaiNotificationEmail.SubscriptionEvent, DélaiNotificationEmail.Execute>({
    name: 'notifications-email',
    eventType: [
      'DélaiDemandé-V2',
      'DemandeDélaiAnnulée-V2',
      'DemandeDélaiPasséeEnInstruction-V2',
      'DemandeDélaiRejetée-V2',
      'DélaiAccordé-V2',
      'DemandeDélaiCorrigée-V2',
    ],
    messageType: 'System.NotificationEmail.Lauréat.Délai',
  });

  délai.addSubscription<HistoriqueProjector.SubscriptionEvent, HistoriqueProjector.Execute>({
    name: 'history',
    eventType: 'all',
    messageType: 'System.Projector.Historique',
  });

  return délai;
};
