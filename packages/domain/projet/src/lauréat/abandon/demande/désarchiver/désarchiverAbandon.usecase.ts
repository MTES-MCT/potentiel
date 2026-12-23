import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';
import { Role } from '@potentiel-domain/utilisateur';

import { IdentifiantProjet } from '#projet';
import type { DésarchiverAbandonCommand } from './désarchiverAbandon.command.js';

export type DésarchiverAbandonUseCase = Message<
  'Lauréat.Abandon.UseCase.DésarchiverAbandon',
  {
    identifiantProjetValue: string;
    dateDésarchivageValue: string;
    identifiantUtilisateurValue: string;
    rôleUtilisateurValue: string;
  }
>;

export const registerDésarchiverAbandonUseCase = () => {
  const handler: MessageHandler<DésarchiverAbandonUseCase> = async (data) => {
    await mediator.send<DésarchiverAbandonCommand>({
      type: 'Lauréat.Abandon.Command.DésarchiverAbandon',
      data: {
        identifiantProjet: IdentifiantProjet.convertirEnValueType(data.identifiantProjetValue),
        dateDésarchivage: DateTime.convertirEnValueType(data.dateDésarchivageValue),
        identifiantUtilisateur: Email.convertirEnValueType(data.identifiantUtilisateurValue),
        rôleUtilisateur: Role.convertirEnValueType(data.rôleUtilisateurValue),
      },
    });
  };
  mediator.register('Lauréat.Abandon.UseCase.DésarchiverAbandon', handler);
};
