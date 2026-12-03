import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { DateTime, Email } from '@potentiel-domain/common';

import type { TypeReprésentantLégal } from '#lauréat/représentantLégal';
import type { DocumentProjet, GetProjetAggregateRoot, IdentifiantProjet } from '#projet';

export type EnregistrerChangementReprésentantLégalCommand = Message<
  'Lauréat.ReprésentantLégal.Command.EnregistrerChangementReprésentantLégal',
  {
    identifiantProjet: IdentifiantProjet.ValueType;
    nomReprésentantLégal: string;
    typeReprésentantLégal: TypeReprésentantLégal.ValueType;
    pièceJustificative: DocumentProjet.ValueType;
    identifiantUtilisateur: Email.ValueType;
    dateChangement: DateTime.ValueType;
  }
>;

export const registerEnregistrerChangementReprésentantLégalCommand = (
  getProjetAggregateRoot: GetProjetAggregateRoot,
) => {
  const handler: MessageHandler<EnregistrerChangementReprésentantLégalCommand> = async ({
    identifiantProjet,
    nomReprésentantLégal,
    typeReprésentantLégal,
    pièceJustificative,
    identifiantUtilisateur,
    dateChangement,
  }) => {
    const projet = await getProjetAggregateRoot(identifiantProjet);

    await projet.lauréat.représentantLégal.enregistrerChangement({
      nomReprésentantLégal,
      typeReprésentantLégal,
      pièceJustificative,
      identifiantUtilisateur,
      dateChangement,
    });
  };
  mediator.register(
    'Lauréat.ReprésentantLégal.Command.EnregistrerChangementReprésentantLégal',
    handler,
  );
};
