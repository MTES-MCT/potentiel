import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { DateTime, Email } from '@potentiel-domain/common';

import type { GetProjetAggregateRoot, IdentifiantProjet } from '#projet';

export type AnnulerChangementReprésentantLégalCommand = Message<
  'Lauréat.ReprésentantLégal.Command.AnnulerChangementReprésentantLégal',
  {
    identifiantProjet: IdentifiantProjet.ValueType;
    identifiantUtilisateur: Email.ValueType;
    dateAnnulation: DateTime.ValueType;
  }
>;

export const registerAnnulerChangementReprésentantLégalCommand = (
  getProjetAggregateRoot: GetProjetAggregateRoot,
) => {
  const handler: MessageHandler<AnnulerChangementReprésentantLégalCommand> = async ({
    identifiantProjet,
    identifiantUtilisateur,
    dateAnnulation,
  }) => {
    const projet = await getProjetAggregateRoot(identifiantProjet);
    await projet.lauréat.représentantLégal.annulerDemandeChangement({
      identifiantUtilisateur,
      dateAnnulation,
    });
  };
  mediator.register(
    'Lauréat.ReprésentantLégal.Command.AnnulerChangementReprésentantLégal',
    handler,
  );
};
