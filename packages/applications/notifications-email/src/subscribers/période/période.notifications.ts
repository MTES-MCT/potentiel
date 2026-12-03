import { type Message, type MessageHandler, mediator } from 'mediateur';
import { match } from 'ts-pattern';

import type { Période } from '@potentiel-domain/periode';

import { handlePériodeNotifiée } from './handlers/index.js';

export type SubscriptionEvent = Période.PériodeEvent;

export type Execute = Message<'System.NotificationEmail.Période', SubscriptionEvent>;

export const register = () => {
  const handler: MessageHandler<Execute> = async (event) =>
    match(event).with({ type: 'PériodeNotifiée-V1' }, handlePériodeNotifiée).exhaustive();

  mediator.register('System.NotificationEmail.Période', handler);
};
