import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';
import { IdentifiantProjet } from '@potentiel-domain/projet';

import * as TypeNotification from '../typeNotification.valueType.js';
import type { SupprimerNotificationApplicationCommand } from './supprimerNotificationApplication.command.js';
import type { NotificationApplicationSuppriméeEvent } from './supprimerNotificationApplication.event.js';

export type SupprimerNotificationApplicationUseCase = Message<
  'NotificationApplication.UseCase.Supprimer',
  {
    identifiantUtilisateurValue: string;
    identifiantProjetValue: string;
    dateValue: string;
    typeNotificationValue: string;
    domaine: NotificationApplicationSuppriméeEvent['payload']['domaine'];
  }
>;

export const registerSupprimerNotificationApplicationUseCase = () => {
  const runner: MessageHandler<SupprimerNotificationApplicationUseCase> = async ({
    typeNotificationValue,
    domaine,
    identifiantProjetValue,
    identifiantUtilisateurValue,
    dateValue,
  }) => {
    const identifiantProjet = IdentifiantProjet.convertirEnValueType(identifiantProjetValue);
    const identifiantUtilisateur = Email.convertirEnValueType(identifiantUtilisateurValue);
    const date = DateTime.convertirEnValueType(dateValue);
    const typeNotification = TypeNotification.convertirEnValueType(typeNotificationValue);

    await mediator.send<SupprimerNotificationApplicationCommand>({
      type: 'NotificationApplication.Command.Supprimer',
      data: {
        typeNotification,
        domaine,
        identifiantProjet,
        identifiantUtilisateur,
        date,
      },
    });
  };
  mediator.register('NotificationApplication.UseCase.Supprimer', runner);
};
