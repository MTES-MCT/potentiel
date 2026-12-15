import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';

import { IdentifiantProjet } from '#projet';
import type { DésarchiverRecoursCommand } from './désarchiverRecours.command.js';

export type DésarchiverRecoursUseCase = Message<
  'Éliminé.Recours.UseCase.DésarchiverRecours',
  {
    identifiantProjetValue: string;
    demandéLeValue: string;
    dateDésarchivageValue: string;
    identifiantUtilisateurValue: string;
  }
>;

export const registerDésarchiverRecoursUseCase = () => {
  const runner: MessageHandler<DésarchiverRecoursUseCase> = async (data) => {
    await mediator.send<DésarchiverRecoursCommand>({
      type: 'Éliminé.Recours.Command.DésarchiverRecours',
      data: {
        identifiantProjet: IdentifiantProjet.convertirEnValueType(data.identifiantProjetValue),
        demandéLe: DateTime.convertirEnValueType(data.demandéLeValue),
        dateDésarchivage: DateTime.convertirEnValueType(data.dateDésarchivageValue),
        identifiantUtilisateur: Email.convertirEnValueType(data.identifiantUtilisateurValue),
      },
    });
  };
  mediator.register('Éliminé.Recours.UseCase.DésarchiverRecours', runner);
};
