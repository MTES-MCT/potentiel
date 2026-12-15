import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { DateTime, Email } from '@potentiel-domain/common';

import type { GetProjetAggregateRoot, IdentifiantProjet } from '#projet';

export type DésarchiverRecoursCommand = Message<
  'Éliminé.Recours.Command.DésarchiverRecours',
  {
    identifiantProjet: IdentifiantProjet.ValueType;
    demandéLe: DateTime.ValueType;
    dateDésarchivage: DateTime.ValueType;
    identifiantUtilisateur: Email.ValueType;
  }
>;

export const registerDésarchiverRecoursCommand = (
  getProjetAggregateRoot: GetProjetAggregateRoot,
) => {
  const handler: MessageHandler<DésarchiverRecoursCommand> = async (data) => {
    const projet = await getProjetAggregateRoot(data.identifiantProjet);
    await projet.éliminé.recours.désarchiver({
      demandéLe: data.demandéLe,
      dateDésarchivage: data.dateDésarchivage,
      identifiantUtilisateur: data.identifiantUtilisateur,
    });
  };
  mediator.register('Éliminé.Recours.Command.DésarchiverRecours', handler);
};
