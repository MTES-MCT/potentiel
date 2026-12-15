import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';
import { IdentifiantProjet } from '@potentiel-domain/projet';

import type { MarquerLueCommand } from './marquerLue.command.js';
import type { NotificationMarquéeLueEvent } from './marquerLue.event.js';

export type MarquerLueUseCase = Message<
  'Notification.UseCase.MarquerLue',
  {
    identifiantUtilisateurValue: string;
    identifiantProjetValue: string;
    dateValue: string;
    domaineValue: NotificationMarquéeLueEvent['payload']['domaine'];
  }
>;

export const registerMarquerLueUseCase = () => {
  const runner: MessageHandler<MarquerLueUseCase> = async ({
    domaineValue,
    identifiantProjetValue,
    identifiantUtilisateurValue,
    dateValue,
  }) => {
    const identifiantProjet = IdentifiantProjet.convertirEnValueType(identifiantProjetValue);
    const identifiantUtilisateur = Email.convertirEnValueType(identifiantUtilisateurValue);
    const date = DateTime.convertirEnValueType(dateValue);

    await mediator.send<MarquerLueCommand>({
      type: 'Notification.Command.MarquerLue',
      data: {
        domaine: domaineValue,
        identifiantProjet,
        identifiantUtilisateur,
        date,
      },
    });
  };
  mediator.register('Notification.UseCase.MarquerLue', runner);
};
