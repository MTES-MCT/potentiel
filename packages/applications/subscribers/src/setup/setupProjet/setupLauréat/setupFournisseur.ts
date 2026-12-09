import { FournisseurNotificationEmail } from '@potentiel-applications/notifications-email';
import { FournisseurProjector, type HistoriqueProjector } from '@potentiel-applications/projectors';
import type { Notification } from '@potentiel-domain/notifications';

import { createSubscriptionSetup } from '../../createSubscriptionSetup.js';

export const setupFournisseur = () => {
  const fournisseur = createSubscriptionSetup('fournisseur');

  FournisseurProjector.register();
  fournisseur.addSubscription<FournisseurProjector.SubscriptionEvent, FournisseurProjector.Execute>(
    {
      name: 'projector',
      eventType: 'all',
      messageType: 'System.Projector.Lauréat.Fournisseur',
    },
  );

  FournisseurNotificationEmail.register();
  fournisseur.addSubscription<
    FournisseurNotificationEmail.SubscriptionEvent,
    FournisseurNotificationEmail.Execute
  >({
    name: 'notifications-email',
    eventType: [
      'ÉvaluationCarboneSimplifiéeModifiée-V1',
      'ChangementFournisseurEnregistré-V1',
      'FournisseurModifié-V1',
    ],
    messageType: 'System.NotificationEmail.Lauréat.Fournisseur',
  });

  fournisseur.addSubscription<HistoriqueProjector.SubscriptionEvent, HistoriqueProjector.Execute>({
    name: 'history',
    eventType: 'all',
    messageType: 'System.Projector.Historique',
  });

  fournisseur.addSubscription<Notification.Saga.SubscriptionEvent, Notification.Saga.Execute>({
    name: 'fournisseur-notif-saga',
    eventType: ['ChangementFournisseurEnregistré-V1'],
    messageType: 'System.Notification.Saga.Execute',
  });

  return fournisseur;
};
