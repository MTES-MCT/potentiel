import { GarantiesFinancièresNotificationEmail } from '@potentiel-applications/notifications-email';
import {
  GarantiesFinancièreProjector,
  type HistoriqueProjector,
} from '@potentiel-applications/projectors';
import { Lauréat } from '@potentiel-domain/projet';

import { createSubscriptionSetup } from '../../createSubscriptionSetup.js';
import type { SetupProjet } from '../setup.js';

export const setupGarantiesFinancières: SetupProjet = ({
  récupererConstitutionGarantiesFinancières,
}) => {
  const garantiesFinancières = createSubscriptionSetup('garanties-financieres');
  Lauréat.GarantiesFinancières.GarantiesFinancièresSaga.register({
    récupererConstitutionGarantiesFinancières,
  });

  GarantiesFinancièreProjector.register();
  garantiesFinancières.addSubscription<
    GarantiesFinancièreProjector.SubscriptionEvent,
    GarantiesFinancièreProjector.Execute
  >({
    name: 'projector',
    eventType: [
      'GarantiesFinancièresDemandées-V1',
      'DépôtGarantiesFinancièresSoumis-V1',
      'DépôtGarantiesFinancièresEnCoursSupprimé-V1',
      'DépôtGarantiesFinancièresEnCoursSupprimé-V2',
      'DépôtGarantiesFinancièresEnCoursModifié-V1',
      'DépôtGarantiesFinancièresEnCoursValidé-V1',
      'DépôtGarantiesFinancièresEnCoursValidé-V2',
      'TypeGarantiesFinancièresImporté-V1',
      'GarantiesFinancièresImportées-V1',
      'GarantiesFinancièresModifiées-V1',
      'AttestationGarantiesFinancièresEnregistrée-V1',
      'GarantiesFinancièresEnregistrées-V1',
      'HistoriqueGarantiesFinancièresEffacé-V1',
      'MainlevéeGarantiesFinancièresDemandée-V1',
      'DemandeMainlevéeGarantiesFinancièresAnnulée-V1',
      'InstructionDemandeMainlevéeGarantiesFinancièresDémarrée-V1',
      'DemandeMainlevéeGarantiesFinancièresAccordée-V1',
      'DemandeMainlevéeGarantiesFinancièresRejetée-V1',
      'MainlevéeGarantiesFinancièresAccordée-V1',
      'GarantiesFinancièresÉchues-V1',
      'RebuildTriggered',
    ],
    messageType: 'System.Projector.Lauréat.GarantiesFinancières',
  });

  GarantiesFinancièresNotificationEmail.register();
  garantiesFinancières.addSubscription<
    GarantiesFinancièresNotificationEmail.SubscriptionEvent,
    GarantiesFinancièresNotificationEmail.Execute
  >({
    name: 'notifications-email',
    eventType: [
      'DépôtGarantiesFinancièresSoumis-V1',
      'DépôtGarantiesFinancièresEnCoursValidé-V1',
      'DépôtGarantiesFinancièresEnCoursValidé-V2',
      'DépôtGarantiesFinancièresEnCoursSupprimé-V1',
      'DépôtGarantiesFinancièresEnCoursSupprimé-V2',
      'DépôtGarantiesFinancièresEnCoursModifié-V1',
      'AttestationGarantiesFinancièresEnregistrée-V1',
      'GarantiesFinancièresModifiées-V1',
      'GarantiesFinancièresEnregistrées-V1',
      'GarantiesFinancièresÉchues-V1',
      'MainlevéeGarantiesFinancièresDemandée-V1',
      'InstructionDemandeMainlevéeGarantiesFinancièresDémarrée-V1',
      'DemandeMainlevéeGarantiesFinancièresAccordée-V1',
      'DemandeMainlevéeGarantiesFinancièresRejetée-V1',
      'DemandeMainlevéeGarantiesFinancièresAnnulée-V1',
    ],
    messageType: 'System.NotificationEmail.Lauréat.GarantiesFinancières',
  });

  garantiesFinancières.addSubscription<
    HistoriqueProjector.SubscriptionEvent,
    HistoriqueProjector.Execute
  >({
    name: 'history',
    eventType: 'all',
    messageType: 'System.Projector.Historique',
  });

  return garantiesFinancières;
};
