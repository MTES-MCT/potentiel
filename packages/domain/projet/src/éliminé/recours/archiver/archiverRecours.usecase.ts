import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';

import { IdentifiantProjet } from '#projet';
import type { ArchiverRecoursCommand } from './archiverRecours.command.js';

export type ArchiverRecoursUseCase = Message<
  'Éliminé.Recours.UseCase.ArchiverRecours',
  {
    identifiantProjetValue: string;
    demandéLeValue: string;
    dateArchivageValue: string;
    identifiantUtilisateurValue: string;
  }
>;

export const registerArchiverRecoursUseCase = () => {
  const runner: MessageHandler<ArchiverRecoursUseCase> = async (data) => {
    await mediator.send<ArchiverRecoursCommand>({
      type: 'Éliminé.Recours.Command.ArchiverRecours',
      data: {
        identifiantProjet: IdentifiantProjet.convertirEnValueType(data.identifiantProjetValue),
        demandéLe: DateTime.convertirEnValueType(data.demandéLeValue),
        dateArchivage: DateTime.convertirEnValueType(data.dateArchivageValue),
        identifiantUtilisateur: Email.convertirEnValueType(data.identifiantUtilisateurValue),
      },
    });
  };
  mediator.register('Éliminé.Recours.UseCase.ArchiverRecours', runner);
};
