import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';
import { Option } from '@potentiel-libraries/monads';

import type { EnregistrerDocumentProjetCommand } from '#document-projet';
import { DocumentRaccordement, RéférenceDossierRaccordement } from '#lauréat/raccordement';
import { type Document, IdentifiantProjet } from '#projet';
import { RéférenceDossierRaccordementDéjàExistantePourLeProjetError } from '../../raccordement.error.js';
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

export const registerTransmettreDemandeComplèteRaccordementUseCase = () => {
  const runner: MessageHandler<TransmettreDemandeComplèteRaccordementUseCase> = async ({
    dateQualificationValue,
    identifiantProjetValue,
    référenceDossierValue,
    accuséRéceptionValue,
    transmiseParValue,
  }) => {
    const identifiantProjet = IdentifiantProjet.convertirEnValueType(identifiantProjetValue);
    const dateQualification = DateTime.convertirEnValueType(dateQualificationValue);
    const transmisePar = Email.convertirEnValueType(transmiseParValue);

    if (accuséRéceptionValue) {
      const accuséRéception = DocumentRaccordement.accuséRéception({
        identifiantProjet: identifiantProjetValue,
        référenceDossierRaccordement: référenceDossierValue,
        dateQualification: dateQualificationValue,
        accuséRéception: accuséRéceptionValue,
      });
      /**
       * Pour ce cas précis on veut vérifier que le document n'est pas déjà existant, ce qui
       * revient à vérifier que le dossier n'existe pas avant d'écraser de faire l'upload.
       */
      const documentExistant = await mediator.send<Document.ConsulterDocumentProjetQuery>({
        type: 'Document.Query.ConsulterDocumentProjet',
        data: {
          documentKey: accuséRéception.formatter(),
        },
      });

      if (Option.isSome(documentExistant)) {
        throw new RéférenceDossierRaccordementDéjàExistantePourLeProjetError();
      }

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
        référenceDossier: RéférenceDossierRaccordement.convertirEnValueType(référenceDossierValue),
        formatAccuséRéception: accuséRéceptionValue?.format ?? undefined,
        transmisePar,
      },
    });
  };

  mediator.register('Lauréat.Raccordement.UseCase.TransmettreDemandeComplèteRaccordement', runner);
};
