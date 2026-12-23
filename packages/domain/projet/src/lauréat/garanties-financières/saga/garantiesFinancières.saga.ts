import { type Message, type MessageHandler, mediator } from 'mediateur';
import { match } from 'ts-pattern';

import type { TâchePlanifiéeExecutéeEvent } from '#lauréat/tâche-planifiée';
import { handleTâchePlanifiéeExecutée } from './handlers/index.js';

export type SubscriptionEvent = TâchePlanifiéeExecutéeEvent;

export type Execute = Message<
  'System.Lauréat.GarantiesFinancières.Saga.Execute',
  SubscriptionEvent
>;

export const register = () => {
  const handler: MessageHandler<Execute> = async (event) => {
    await match(event)
      .with({ type: 'TâchePlanifiéeExecutée-V1' }, handleTâchePlanifiéeExecutée)
      .exhaustive();
  };
  mediator.register('System.Lauréat.GarantiesFinancières.Saga.Execute', handler);
};
