import { UtilisateurNotificationEmail } from '@potentiel-applications/notifications-email';
import { UtilisateurProjector } from '@potentiel-applications/projectors';

import { createSubscriptionSetup } from './createSubscriptionSetup.js';

export const setupUtilisateur = () => {
  const utilisateur = createSubscriptionSetup('utilisateur');

  UtilisateurProjector.register();
  utilisateur.addSubscription<UtilisateurProjector.SubscriptionEvent, UtilisateurProjector.Execute>(
    {
      name: 'projector',
      eventType: [
        'RebuildTriggered',
        'UtilisateurInvité-V1',
        'UtilisateurInvité-V2',
        'PorteurInvité-V1',
        'UtilisateurDésactivé-V1',
        'UtilisateurRéactivé-V1',
        'RôleUtilisateurModifié-V1',
        'FiltresUtilisateurDéfinis-V1',
      ],
      messageType: 'System.Projector.Utilisateur',
    },
  );

  UtilisateurNotificationEmail.register();

  utilisateur.addSubscription<
    UtilisateurNotificationEmail.SubscriptionEvent,
    UtilisateurNotificationEmail.Execute
  >({
    name: 'notifications-email',
    eventType: ['PorteurInvité-V1', 'UtilisateurInvité-V2', 'RôleUtilisateurModifié-V1'],
    messageType: 'System.NotificationEmail.Utilisateur',
  });

  return utilisateur;
};
