import { ProducteurNotificationEmail } from '@potentiel-applications/notifications-email';
import { type HistoriqueProjector, ProducteurProjector } from '@potentiel-applications/projectors';
import type { Notification } from '@potentiel-domain/notifications';

import { createSubscriptionSetup } from '../../createSubscriptionSetup.js';

export const setupProducteur = () => {
  const producteur = createSubscriptionSetup('producteur');

  ProducteurProjector.register();
  producteur.addSubscription<ProducteurProjector.SubscriptionEvent, ProducteurProjector.Execute>({
    name: 'projector',
    eventType: [
      'RebuildTriggered',
      'ProducteurImporté-V1',
      'ProducteurModifié-V1',
      'ChangementProducteurEnregistré-V1',
      'NuméroIdentificationCorrigé-V1',
    ],
    messageType: 'System.Projector.Lauréat.Producteur',
  });

  ProducteurNotificationEmail.register();
  producteur.addSubscription<
    ProducteurNotificationEmail.SubscriptionEvent,
    ProducteurNotificationEmail.Execute
  >({
    name: 'notifications-email',
    eventType: ['ProducteurModifié-V1', 'ChangementProducteurEnregistré-V1'],
    messageType: 'System.NotificationEmail.Lauréat.Producteur',
  });

  producteur.addSubscription<HistoriqueProjector.SubscriptionEvent, HistoriqueProjector.Execute>({
    name: 'history',
    eventType: 'all',
    messageType: 'System.Projector.Historique',
  });

  producteur.addSubscription<Notification.Saga.SubscriptionEvent, Notification.Saga.Execute>({
    name: 'producteur-notif-saga',
    eventType: ['ChangementProducteurEnregistré-V1'],
    messageType: 'System.Notification.Saga.Execute',
  });

  return producteur;
};
