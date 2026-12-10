import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';

import type { EnregistrerDocumentProjetCommand } from '#document-projet';
import { DocumentRaccordement, RéférenceDossierRaccordement } from '#lauréat/raccordement';
import { type GetProjetAggregateRoot, IdentifiantProjet } from '#projet';
import type { TransmettreDemandeComplèteRaccordementCommand } from './transmettreDemandeComplèteRaccordement.command.js';

export type TransmettreDemandeComplèteRaccordementUseCase = Message<
  'Lauréat.Raccordement.UseCase.TransmettreDemandeComplèteRaccordement',
  {
    identifiantProjetValue: string;
    dateQualificationValue: string;
    référenceDossierValue: string;
    accuséRéceptionValue?: {
      content: ReadableStream;
      format: string;
    };
    transmiseParValue: string;
  }
>;

export const registerTransmettreDemandeComplèteRaccordementUseCase = (
  getProjetAggregateRoot: GetProjetAggregateRoot,
) => {
  const runner: MessageHandler<TransmettreDemandeComplèteRaccordementUseCase> = async ({
    dateQualificationValue,
    identifiantProjetValue,
    référenceDossierValue,
    accuséRéceptionValue,
    transmiseParValue,
  }) => {
    const identifiantProjet = IdentifiantProjet.convertirEnValueType(identifiantProjetValue);
    const dateQualification = DateTime.convertirEnValueType(dateQualificationValue);
    const référenceDossier =
      RéférenceDossierRaccordement.convertirEnValueType(référenceDossierValue);
    const transmisePar = Email.convertirEnValueType(transmiseParValue);

    const projet = await getProjetAggregateRoot(identifiantProjet);

    projet.lauréat.raccordement.vérifierQueLaDemandeComplètePeutÊtreTransmise({
      dateQualification,
      référenceDossier,
    });

    if (accuséRéceptionValue) {
      const accuséRéception = DocumentRaccordement.accuséRéception({
        identifiantProjet: identifiantProjetValue,
        référenceDossierRaccordement: référenceDossierValue,
        dateQualification: dateQualificationValue,
        accuséRéception: accuséRéceptionValue,
      });

      await mediator.send<EnregistrerDocumentProjetCommand>({
        type: 'Document.Command.EnregistrerDocumentProjet',
        data: {
          content: accuséRéceptionValue.content,
          documentProjet: accuséRéception,
        },
      });
    }

    await mediator.send<TransmettreDemandeComplèteRaccordementCommand>({
      type: 'Lauréat.Raccordement.Command.TransmettreDemandeComplèteRaccordement',
      data: {
        identifiantProjet,
        dateQualification,
        référenceDossier,
        formatAccuséRéception: accuséRéceptionValue?.format ?? undefined,
        transmisePar,
      },
    });
  };

  mediator.register('Lauréat.Raccordement.UseCase.TransmettreDemandeComplèteRaccordement', runner);
};
