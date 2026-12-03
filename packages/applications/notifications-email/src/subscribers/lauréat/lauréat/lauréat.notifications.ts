import { type Message, type MessageHandler, mediator } from 'mediateur';
import { match } from 'ts-pattern';

import type { Lauréat } from '@potentiel-domain/projet';

import {
  handleCahierDesChargesChoisi,
  handleChangementNomProjetEnregistré,
  handleLauréatNotifié,
  handleNomProjetModifié,
  handleSiteDeProductionModifié,
} from './handlers/index.js';

export type SubscriptionEvent =
  | Lauréat.CahierDesChargesChoisiEvent
  | Lauréat.ChangementNomProjetEnregistréEvent
  | Lauréat.LauréatNotifiéEvent
  | Lauréat.NomProjetModifiéEvent
  | Lauréat.SiteDeProductionModifiéEvent;

export type Execute = Message<'System.NotificationEmail.Lauréat', SubscriptionEvent>;

export const register = () => {
  const handler: MessageHandler<Execute> = async (event) => {
    return await match(event)
      .with({ type: 'LauréatNotifié-V2' }, handleLauréatNotifié)
      .with({ type: 'CahierDesChargesChoisi-V1' }, handleCahierDesChargesChoisi)
      .with({ type: 'ChangementNomProjetEnregistré-V1' }, handleChangementNomProjetEnregistré)
      .with({ type: 'NomProjetModifié-V1' }, handleNomProjetModifié)
      .with({ type: 'SiteDeProductionModifié-V1' }, handleSiteDeProductionModifié)
      .exhaustive();
  };

  mediator.register('System.NotificationEmail.Lauréat', handler);
};
