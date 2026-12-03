import { type Message, type MessageHandler, mediator } from 'mediateur';
import { match } from 'ts-pattern';

import type { LauréatNotifiéEvent } from '#lauréat';
import type { Lauréat, RécupererGRDParVillePort } from '#projet';
import { handleLauréatNotifié, handleTâchePlanifiéeExecutée } from './handlers/index.js';

export type SubscriptionEvent =
  | LauréatNotifiéEvent
  | Lauréat.TâchePlanifiée.TâchePlanifiéeExecutéeEvent;

export type Execute = Message<'System.Lauréat.Raccordement.Saga.Execute', SubscriptionEvent>;

export type RegisterRaccordementSagaDependencies = {
  récupérerGRDParVille: RécupererGRDParVillePort;
};

export const register = ({ récupérerGRDParVille }: RegisterRaccordementSagaDependencies) => {
  const handler: MessageHandler<Execute> = async (event) =>
    match(event)
      .with({ type: 'LauréatNotifié-V2' }, (event) =>
        handleLauréatNotifié({ event, récupérerGRDParVille }),
      )
      .with({ type: 'TâchePlanifiéeExecutée-V1' }, handleTâchePlanifiéeExecutée)
      .exhaustive();

  mediator.register('System.Lauréat.Raccordement.Saga.Execute', handler);
};
