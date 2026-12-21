import { PériodeNotificationEmail } from '@potentiel-applications/notifications-email';
import { PériodeProjector } from '@potentiel-applications/projectors';
import { Période } from '@potentiel-domain/periode';
import type { Lauréat } from '@potentiel-domain/projet';

import { createSubscriptionSetup, type SubscriberSetup } from './createSubscriptionSetup.js';

export type SetupPériodeDependencies = {
  récupérerCandidaturesÀImporter: Période.RécupérerCandidaturesÀImporterPort;
  récupererConstitutionGarantiesFinancières: Lauréat.GarantiesFinancières.RécupererConstitutionGarantiesFinancièresPort;
};
export type SetupPériode = (dependencies: SetupPériodeDependencies) => SubscriberSetup;

export const setupPériode: SetupPériode = ({
  récupérerCandidaturesÀImporter,
  récupererConstitutionGarantiesFinancières,
}) => {
  const période = createSubscriptionSetup('période');

  Période.PériodeSaga.register({
    récupérerCandidaturesÀImporter,
    récupererConstitutionGarantiesFinancières,
  });

  PériodeProjector.register();
  période.addSubscription<PériodeProjector.SubscriptionEvent, PériodeProjector.Execute>({
    name: 'projector',
    eventType: [
      'ImportPériodeInitié-V1',
      'PériodeImportée-V1',
      'PériodeNotifiée-V1',
      'RebuildTriggered',
    ],
    messageType: 'System.Projector.Période',
  });

  PériodeNotificationEmail.register();
  période.addSubscription<
    PériodeNotificationEmail.SubscriptionEvent,
    PériodeNotificationEmail.Execute
  >({
    name: 'notifications-email',
    eventType: ['PériodeNotifiée-V1', 'PériodeImportée-V1'],
    messageType: 'System.NotificationEmail.Période',
  });

  période.addSubscription<Période.PériodeSaga.SubscriptionEvent, Période.PériodeSaga.Execute>({
    name: 'periode-saga',
    eventType: ['ImportPériodeInitié-V1'],
    messageType: 'System.Période.Saga.Execute',
  });

  return période;
};
