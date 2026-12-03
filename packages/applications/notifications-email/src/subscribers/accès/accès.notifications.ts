import { type Message, type MessageHandler, mediator } from 'mediateur';
import { match } from 'ts-pattern';

import type { Accès } from '@potentiel-domain/projet';

import {
  handleAccèsProjetAutoriséSuiteÀRéclamation,
  handleAccèsProjetRetiré,
} from './handlers/index.js';

export type SubscriptionEvent = Accès.AccèsEvent;

export type Execute = Message<'System.NotificationEmail.Accès', SubscriptionEvent>;

export const register = () => {
  const handler: MessageHandler<Execute> = async (event) =>
    match(event)
      .with({ type: 'AccèsProjetRetiré-V1' }, handleAccèsProjetRetiré)
      .with(
        {
          type: 'AccèsProjetAutorisé-V1',
          payload: {
            raison: 'réclamation',
          },
        },
        handleAccèsProjetAutoriséSuiteÀRéclamation,
      )
      .otherwise(() => Promise.resolve());

  mediator.register('System.NotificationEmail.Accès', handler);
};
