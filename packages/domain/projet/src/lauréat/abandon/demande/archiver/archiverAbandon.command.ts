import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { DateTime, Email } from '@potentiel-domain/common';
import type { Role } from '@potentiel-domain/utilisateur';

import type { GetProjetAggregateRoot, IdentifiantProjet } from '#projet';

export type ArchiverAbandonCommand = Message<
  'Lauréat.Abandon.Command.ArchiverAbandon',
  {
    identifiantProjet: IdentifiantProjet.ValueType;
    dateArchivage: DateTime.ValueType;
    identifiantUtilisateur: Email.ValueType;
    rôleUtilisateur: Role.ValueType;
  }
>;

export const registerArchiverAbandonCommand = (getProjetAggregateRoot: GetProjetAggregateRoot) => {
  const handler: MessageHandler<ArchiverAbandonCommand> = async (data) => {
    const projet = await getProjetAggregateRoot(data.identifiantProjet);
    await projet.lauréat.abandon.archiver(data);
  };
  mediator.register('Lauréat.Abandon.Command.ArchiverAbandon', handler);
};
