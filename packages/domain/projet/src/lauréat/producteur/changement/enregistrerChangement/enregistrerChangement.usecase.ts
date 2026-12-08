import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';

import type { EnregistrerDocumentProjetCommand } from '#document-projet';
import { DocumentProducteur, NuméroIdentification } from '#lauréat/producteur';
import { IdentifiantProjet } from '#projet';
import type { EnregistrerChangementProducteurCommand } from './enregistrerChangement.command.js';

export type EnregistrerChangementProducteurUseCase = Message<
  'Lauréat.Producteur.UseCase.EnregistrerChangement',
  {
    identifiantProjetValue: string;
    identifiantUtilisateurValue: string;
    producteurValue: string;
    dateChangementValue: string;
    numéroIdentificationValue?: { siren?: string; siret?: string };
    raisonValue?: string;
    pièceJustificativeValue: {
      content: ReadableStream;
      format: string;
    };
  }
>;

export const registerEnregistrerChangementProducteurUseCase = () => {
  const handler: MessageHandler<EnregistrerChangementProducteurUseCase> = async ({
    identifiantProjetValue,
    identifiantUtilisateurValue,
    producteurValue,
    dateChangementValue,
    pièceJustificativeValue,
    raisonValue,
    numéroIdentificationValue,
  }) => {
    const identifiantProjet = IdentifiantProjet.convertirEnValueType(identifiantProjetValue);
    const identifiantUtilisateur = Email.convertirEnValueType(identifiantUtilisateurValue);
    const dateChangement = DateTime.convertirEnValueType(dateChangementValue);
    const numéroIdentification = numéroIdentificationValue
      ? NuméroIdentification.bind(numéroIdentificationValue)
      : undefined;

    const pièceJustificative = DocumentProducteur.pièceJustificative({
      identifiantProjet: identifiantProjet.formatter(),
      enregistréLe: dateChangement.formatter(),
      pièceJustificative: pièceJustificativeValue,
    });

    await mediator.send<EnregistrerDocumentProjetCommand>({
      type: 'Document.Command.EnregistrerDocumentProjet',
      data: {
        content: pièceJustificativeValue.content,
        documentProjet: pièceJustificative,
      },
    });

    await mediator.send<EnregistrerChangementProducteurCommand>({
      type: 'Lauréat.Producteur.Command.EnregistrerChangement',
      data: {
        identifiantProjet,
        identifiantUtilisateur,
        producteur: producteurValue,
        dateChangement,
        pièceJustificative,
        raison: raisonValue,
        numéroIdentification,
      },
    });
  };

  mediator.register('Lauréat.Producteur.UseCase.EnregistrerChangement', handler);
};
