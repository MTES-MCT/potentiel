import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';

import { MotifMainlevéeGarantiesFinancières } from '#lauréat/garanties-financières';
import { IdentifiantProjet } from '#projet';
import type { DemanderMainlevéeGarantiesFinancièresCommand } from './demanderMainlevéeGarantiesFinancières.command.js';

export type DemanderMainlevéeGarantiesFinancièresUseCase = Message<
  'Lauréat.GarantiesFinancières.UseCase.DemanderMainlevée',
  {
    identifiantProjetValue: string;
    motifValue: string;
    demandéLeValue: string;
    demandéParValue: string;
  }
>;

export const registerDemanderMainlevéeGarantiesFinancièresUseCase = () => {
  const runner: MessageHandler<DemanderMainlevéeGarantiesFinancièresUseCase> = async ({
    identifiantProjetValue,
    motifValue,
    demandéLeValue,
    demandéParValue,
  }) => {
    const identifiantProjet = IdentifiantProjet.convertirEnValueType(identifiantProjetValue);
    const motif = MotifMainlevéeGarantiesFinancières.convertirEnValueType(motifValue);
    const demandéLe = DateTime.convertirEnValueType(demandéLeValue);
    const demandéPar = Email.convertirEnValueType(demandéParValue);

    await mediator.send<DemanderMainlevéeGarantiesFinancièresCommand>({
      type: 'Lauréat.GarantiesFinancières.Command.DemanderMainlevée',
      data: {
        demandéLe,
        demandéPar,
        identifiantProjet,
        motif,
      },
    });
  };
  mediator.register('Lauréat.GarantiesFinancières.UseCase.DemanderMainlevée', runner);
};
