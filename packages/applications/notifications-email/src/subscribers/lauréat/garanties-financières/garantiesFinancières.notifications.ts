import { type Message, type MessageHandler, mediator } from 'mediateur';
import { match, P } from 'ts-pattern';

import type { Lauréat } from '@potentiel-domain/projet';

import { handleDépôtGarantiesFinancièresModifié } from './handlers/dépôt/dépôtGarantiesFinancièresModifié.handler.js';
import { handleDépôtGarantiesFinancièresSupprimé } from './handlers/dépôt/dépôtGarantiesFinancièresSupprimé.handler.js';
import {
  handleAttestationGarantiesFinancièresEnregistrée,
  handleDemandeMainlevéeAccordée,
  handleDemandeMainlevéePasséeEnInstruction,
  handleDemandeMainlevéeRejetée,
  handleDépôtGarantiesFinancièresSoumis,
  handleDépôtGarantiesFinancièresValidé,
  handleGarantiesFinancièresMiseÀJour,
  handleGarantiesFinancièresÉchues,
  handleMainlevéeDemandée,
} from './handlers/index.js';
import { handleDemandeMainlevéeAnnulée } from './handlers/mainlevée/demandeMainlevéeAnnulée.handler.js';

export type SubscriptionEvent = Lauréat.GarantiesFinancières.GarantiesFinancièresEvent;

export type Execute = Message<
  'System.NotificationEmail.Lauréat.GarantiesFinancières',
  SubscriptionEvent
>;

export const register = () => {
  const handler: MessageHandler<Execute> = async (event) => {
    return (
      match(event)
        //#region Dépôt
        .with(
          {
            type: 'DépôtGarantiesFinancièresSoumis-V1',
          },
          handleDépôtGarantiesFinancièresSoumis,
        )
        .with(
          {
            type: 'DépôtGarantiesFinancièresEnCoursValidé-V2',
          },
          handleDépôtGarantiesFinancièresValidé,
        )
        .with(
          {
            type: 'DépôtGarantiesFinancièresEnCoursSupprimé-V2',
          },
          handleDépôtGarantiesFinancièresSupprimé,
        )
        .with(
          {
            type: 'DépôtGarantiesFinancièresEnCoursModifié-V1',
          },
          handleDépôtGarantiesFinancièresModifié,
        )
        //#endregion Dépôt
        //#region Actuelles
        .with(
          { type: 'AttestationGarantiesFinancièresEnregistrée-V1' },
          handleAttestationGarantiesFinancièresEnregistrée,
        )
        .with(
          {
            type: P.union(
              'GarantiesFinancièresEnregistrées-V1',
              'GarantiesFinancièresModifiées-V1',
            ),
          },
          handleGarantiesFinancièresMiseÀJour,
        )
        .with({ type: 'GarantiesFinancièresÉchues-V1' }, handleGarantiesFinancièresÉchues)
        //#endregion Actuelles
        //#region Mainlevée
        .with({ type: 'MainlevéeGarantiesFinancièresDemandée-V1' }, handleMainlevéeDemandée)
        .with(
          {
            type: 'DemandeMainlevéeGarantiesFinancièresAccordée-V1',
          },
          handleDemandeMainlevéeAccordée,
        )
        .with(
          {
            type: 'DemandeMainlevéeGarantiesFinancièresRejetée-V1',
          },
          handleDemandeMainlevéeRejetée,
        )
        .with(
          {
            type: 'InstructionDemandeMainlevéeGarantiesFinancièresDémarrée-V1',
          },
          handleDemandeMainlevéePasséeEnInstruction,
        )
        .with(
          { type: 'DemandeMainlevéeGarantiesFinancièresAnnulée-V1' },
          handleDemandeMainlevéeAnnulée,
        )
        //#endregion Mainlevée
        //#region Évènements ignorés
        .with(
          {
            type: P.union(
              'GarantiesFinancièresDemandées-V1',
              'GarantiesFinancièresImportées-V1',
              'HistoriqueGarantiesFinancièresEffacé-V1',
              'TypeGarantiesFinancièresImporté-V1',
              'DépôtGarantiesFinancièresEnCoursSupprimé-V1',
              'DépôtGarantiesFinancièresEnCoursValidé-V1',
              'MainlevéeGarantiesFinancièresAccordée-V1',
            ),
          },
          () => Promise.resolve(),
        )
        //#endregion Évènements ignorés
        .exhaustive()
    );
  };

  mediator.register('System.NotificationEmail.Lauréat.GarantiesFinancières', handler);
};
