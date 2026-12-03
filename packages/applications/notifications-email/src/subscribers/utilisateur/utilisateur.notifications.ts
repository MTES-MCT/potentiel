import { type Message, type MessageHandler, mediator } from 'mediateur';
import { match } from 'ts-pattern';

import type {
  PorteurInvitéEvent,
  RôleUtilisateurModifiéEvent,
  UtilisateurInvitéEvent,
} from '@potentiel-domain/utilisateur';

import {
  handlePorteurInvité,
  handleRôleUtilisateurModifié,
  handleUtilisateurInvité,
} from './handlers/index.js';

export type SubscriptionEvent =
  | PorteurInvitéEvent
  | UtilisateurInvitéEvent
  | RôleUtilisateurModifiéEvent;

export type Execute = Message<'System.NotificationEmail.Utilisateur', SubscriptionEvent>;

export const register = () => {
  const handler: MessageHandler<Execute> = async (event) =>
    match(event)
      .with({ type: 'PorteurInvité-V1' }, handlePorteurInvité)
      .with({ type: 'UtilisateurInvité-V2' }, handleUtilisateurInvité)
      .with({ type: 'RôleUtilisateurModifié-V1' }, handleRôleUtilisateurModifié)
      .exhaustive();

  mediator.register('System.NotificationEmail.Utilisateur', handler);
};
