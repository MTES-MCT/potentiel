import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { DateTime, Email } from '@potentiel-domain/common';
import type { Role } from '@potentiel-domain/utilisateur';

import type { GetProjetAggregateRoot, IdentifiantProjet } from '#projet';

export type DésarchiverAbandonCommand = Message<
  'Lauréat.Abandon.Command.DésarchiverAbandon',
  {
    identifiantProjet: IdentifiantProjet.ValueType;
    dateDésarchivage: DateTime.ValueType;
    identifiantUtilisateur: Email.ValueType;
    rôleUtilisateur: Role.ValueType;
  }
>;

export const registerDésarchiverAbandonCommand = (
  getProjetAggregateRoot: GetProjetAggregateRoot,
) => {
  const handler: MessageHandler<DésarchiverAbandonCommand> = async (data) => {
    const projet = await getProjetAggregateRoot(data.identifiantProjet);
    await projet.lauréat.abandon.désarchiver(data);
  };
  mediator.register('Lauréat.Abandon.Command.DésarchiverAbandon', handler);
};
