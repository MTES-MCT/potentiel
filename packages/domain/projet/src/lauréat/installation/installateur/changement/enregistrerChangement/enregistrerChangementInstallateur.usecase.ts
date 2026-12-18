import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';

import type { EnregistrerDocumentProjetCommand } from '#document-projet';
import { DocumentInstallateur } from '#lauréat/installation';
import { IdentifiantProjet } from '#projet';
import type { EnregistrerChangementInstallateurCommand } from './enregistrerChangementInstallateur.command.js';

export type EnregistrerChangementInstallateurUseCase = Message<
  'Lauréat.Installateur.UseCase.EnregistrerChangement',
  {
    identifiantProjetValue: string;
    identifiantUtilisateurValue: string;
    installateurValue: string;
    dateChangementValue: string;
    raisonValue: string;
    pièceJustificativeValue: {
      content: ReadableStream;
      format: string;
    };
  }
>;

export const registerEnregistrerChangementInstallateurUseCase = () => {
  const handler: MessageHandler<EnregistrerChangementInstallateurUseCase> = async ({
    identifiantProjetValue,
    identifiantUtilisateurValue,
    installateurValue,
    dateChangementValue,
    pièceJustificativeValue,
    raisonValue,
  }) => {
    const identifiantProjet = IdentifiantProjet.convertirEnValueType(identifiantProjetValue);
    const identifiantUtilisateur = Email.convertirEnValueType(identifiantUtilisateurValue);
    const dateChangement = DateTime.convertirEnValueType(dateChangementValue);
    const pièceJustificative = DocumentInstallateur.pièceJustificative({
      identifiantProjet: identifiantProjetValue,
      enregistréLe: dateChangementValue,
      pièceJustificative: {
        format: pièceJustificativeValue.format,
      },
    });

    await mediator.send<EnregistrerDocumentProjetCommand>({
      type: 'Document.Command.EnregistrerDocumentProjet',
      data: {
        content: pièceJustificativeValue.content,
        documentProjet: pièceJustificative,
      },
    });

    await mediator.send<EnregistrerChangementInstallateurCommand>({
      type: 'Lauréat.Installateur.Command.EnregistrerChangement',
      data: {
        identifiantProjet,
        identifiantUtilisateur,
        installateur: installateurValue,
        dateChangement,
        pièceJustificative,
        raison: raisonValue,
      },
    });
  };

  mediator.register('Lauréat.Installateur.UseCase.EnregistrerChangement', handler);
};
