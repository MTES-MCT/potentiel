import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';
import type { Find } from '@potentiel-domain/entity';
import type { IdentifiantProjet } from '@potentiel-domain/projet';
import { Option } from '@potentiel-libraries/monads';

import { Période } from '../index.js';
import { type IdentifiantPériode, type PériodeEntity, StatutPériode } from '../période.js';

export type ConsulterPériodeReadModel = {
  identifiantPériode: IdentifiantPériode.ValueType;
  statutPériode: Période.StatutPériode.ValueType;

  importInitiéPar?: Email.ValueType;

  importéeLe?: DateTime.ValueType;
  importéePar?: Email.ValueType;

  notifiéeLe?: DateTime.ValueType;
  notifiéePar?: Email.ValueType;

  projetsEnErreur: Array<IdentifiantProjet.ValueType['numéroCRE']>;
};

export type ConsulterPériodeQuery = Message<
  'Période.Query.ConsulterPériode',
  {
    identifiantPériodeValue: string;
  },
  Option.Type<ConsulterPériodeReadModel>
>;

export type ConsulterPériodeDependencies = {
  find: Find;
};

export const registerConsulterPériodeQuery = ({ find }: ConsulterPériodeDependencies) => {
  const handler: MessageHandler<ConsulterPériodeQuery> = async ({ identifiantPériodeValue }) => {
    const result = await find<PériodeEntity>(`période|${identifiantPériodeValue}`);

    return Option.isSome(result) ? mapToReadModel(result) : Option.none;
  };

  mediator.register('Période.Query.ConsulterPériode', handler);
};

export const mapToReadModel = (période: PériodeEntity): ConsulterPériodeReadModel => ({
  identifiantPériode: Période.IdentifiantPériode.convertirEnValueType(période.identifiantPériode),
  statutPériode: StatutPériode.convertirEnValueType(période.statut),
  importéeLe: période.importéeLe ? DateTime.convertirEnValueType(période.importéeLe) : undefined,
  importéePar: période.importéePar ? Email.convertirEnValueType(période.importéePar) : undefined,
  notifiéeLe: période.notifiéeLe ? DateTime.convertirEnValueType(période.notifiéeLe) : undefined,
  notifiéePar: période.notifiéePar ? Email.convertirEnValueType(période.notifiéePar) : undefined,
  projetsEnErreur: période.projetsEnErreur.map((p) => p.identifiantProjet),
  importInitiéPar: période.importInitiéPar
    ? Email.convertirEnValueType(période.importInitiéPar)
    : undefined,
});
