import { type Message, type MessageHandler, mediator } from 'mediateur';
import { match } from 'ts-pattern';

import type { Notification } from '@potentiel-domain/notifications';
import type { RebuildTriggered } from '@potentiel-infrastructure/pg-event-sourcing';

import { notificationAjoutéeProjector } from './notificationAjoutée.projector.js';
import { notificationRebuildTriggeredProjector } from './notificationRebuildTriggered.projector.js';
import { notificationSuppriméeProjector } from './notificationSupprimée.projector.js';

export type SubscriptionEvent = Notification.NotificationEvent | RebuildTriggered;

export type Execute = Message<'System.Projector.Notification', SubscriptionEvent>;

export const register = () => {
  const handler: MessageHandler<Execute> = (event) =>
    match(event)
      .with({ type: 'RebuildTriggered' }, notificationRebuildTriggeredProjector)
      .with({ type: 'NotificationAjoutée-V1' }, notificationAjoutéeProjector)
      .with({ type: 'NotificationSupprimée-V1' }, notificationSuppriméeProjector)
      .exhaustive();

  mediator.register('System.Projector.Notification', handler);
};
