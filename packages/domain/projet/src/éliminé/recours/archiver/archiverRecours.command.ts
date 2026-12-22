import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { DateTime, Email } from '@potentiel-domain/common';

import type { GetProjetAggregateRoot, IdentifiantProjet } from '#projet';

export type ArchiverRecoursCommand = Message<
  'Éliminé.Recours.Command.ArchiverRecours',
  {
    identifiantProjet: IdentifiantProjet.ValueType;
    dateArchivage: DateTime.ValueType;
    identifiantUtilisateur: Email.ValueType;
  }
>;

export const registerArchiverRecoursCommand = (getProjetAggregateRoot: GetProjetAggregateRoot) => {
  const handler: MessageHandler<ArchiverRecoursCommand> = async (data) => {
    const projet = await getProjetAggregateRoot(data.identifiantProjet);
    await projet.éliminé.recours.archiver({
      dateArchivage: data.dateArchivage,
      identifiantUtilisateur: data.identifiantUtilisateur,
    });
  };
  mediator.register('Éliminé.Recours.Command.ArchiverRecours', handler);
};
