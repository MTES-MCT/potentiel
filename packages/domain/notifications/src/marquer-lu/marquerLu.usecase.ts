import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';
import { IdentifiantProjet } from '@potentiel-domain/projet';

import type { MarquerLuCommand } from './marquerLu.command.js';
import type { NotificationMarquéeLueEvent } from './marquerLu.event.js';

export type MarquerLuUseCase = Message<
  'Notification.UseCase.MarquerLu',
  {
    identifiantUtilisateurValue: string;
    identifiantProjetValue: string;
    dateValue: string;
    domaineValue: NotificationMarquéeLueEvent['payload']['domaine'];
  }
>;

export const registerMarquerLuUseCase = () => {
  const runner: MessageHandler<MarquerLuUseCase> = async ({
    domaineValue,
    identifiantProjetValue,
    identifiantUtilisateurValue,
    dateValue,
  }) => {
    const identifiantProjet = IdentifiantProjet.convertirEnValueType(identifiantProjetValue);
    const identifiantUtilisateur = Email.convertirEnValueType(identifiantUtilisateurValue);
    const date = DateTime.convertirEnValueType(dateValue);

    await mediator.send<MarquerLuCommand>({
      type: 'Notification.Command.MarquerLu',
      data: {
        domaine: domaineValue,
        identifiantProjet,
        identifiantUtilisateur,
        date,
      },
    });
  };
  mediator.register('Notification.UseCase.MarquerLu', runner);
};
