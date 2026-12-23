import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';
import { Role } from '@potentiel-domain/utilisateur';

import { IdentifiantProjet } from '#projet';
import type { ArchiverAbandonCommand } from './archiverAbandon.command.js';

export type ArchiverAbandonUseCase = Message<
  'Lauréat.Abandon.UseCase.ArchiverAbandon',
  {
    identifiantProjetValue: string;
    dateArchivageValue: string;
    identifiantUtilisateurValue: string;
    rôleUtilisateurValue: string;
  }
>;

export const registerArchiverAbandonUseCase = () => {
  const handler: MessageHandler<ArchiverAbandonUseCase> = async (data) => {
    await mediator.send<ArchiverAbandonCommand>({
      type: 'Lauréat.Abandon.Command.ArchiverAbandon',
      data: {
        identifiantProjet: IdentifiantProjet.convertirEnValueType(data.identifiantProjetValue),
        dateArchivage: DateTime.convertirEnValueType(data.dateArchivageValue),
        identifiantUtilisateur: Email.convertirEnValueType(data.identifiantUtilisateurValue),
        rôleUtilisateur: Role.convertirEnValueType(data.rôleUtilisateurValue),
      },
    });
  };
  mediator.register('Lauréat.Abandon.UseCase.ArchiverAbandon', handler);
};
