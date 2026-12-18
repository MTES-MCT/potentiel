import { RecoursNotificationEmail } from '@potentiel-applications/notifications-email';
import { type HistoriqueProjector, RecoursProjector } from '@potentiel-applications/projectors';

import { createSubscriptionSetup } from '../../createSubscriptionSetup.js';

export const setupRecours = () => {
  const recours = createSubscriptionSetup('recours');

  RecoursProjector.register();
  recours.addSubscription<RecoursProjector.SubscriptionEvent, RecoursProjector.Execute>({
    name: 'projector',
    eventType: [
      'RecoursDemandé-V1',
      'RecoursAccordé-V1',
      'RecoursAccordé-V2',
      'RecoursAnnulé-V1',
      'RecoursRejeté-V1',
      'RecoursPasséEnInstruction-V1',
      'RecoursArchivé-V1',
      'RecoursDésarchivé-V1',
      'RebuildTriggered',
    ],
    messageType: 'System.Projector.Eliminé.Recours',
  });

  RecoursNotificationEmail.register();
  recours.addSubscription<
    RecoursNotificationEmail.SubscriptionEvent,
    RecoursNotificationEmail.Execute
  >({
    name: 'notifications-email',
    eventType: [
      'RecoursDemandé-V1',
      'RecoursAccordé-V2',
      'RecoursAnnulé-V1',
      'RecoursRejeté-V1',
      'RecoursPasséEnInstruction-V1',
    ],
    messageType: 'System.NotificationEmail.Éliminé.Recours',
  });

  recours.addSubscription<HistoriqueProjector.SubscriptionEvent, HistoriqueProjector.Execute>({
    name: 'history',
    eventType: 'all',
    messageType: 'System.Projector.Historique',
  });

  return recours;
};
