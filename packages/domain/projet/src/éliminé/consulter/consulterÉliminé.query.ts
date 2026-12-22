import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { DateTime, Email } from '@potentiel-domain/common';
import type { Find } from '@potentiel-domain/entity';
import { Option } from '@potentiel-libraries/monads';

import type { CandidatureEntity, UnitéPuissance } from '#candidature';
import { type Candidature, type DocumentProjet, IdentifiantProjet } from '#projet';
import { mapToReadModel as mapToCandidatureReadModel } from '../../candidature/consulter/consulterCandidature.query.js';
import type { ÉliminéEntity } from '../éliminé.entity.js';

export type ConsulterÉliminéReadModel = {
  identifiantProjet: IdentifiantProjet.ValueType;
  notifiéLe: DateTime.ValueType;
  notifiéPar: Email.ValueType;
  attestationDésignation?: DocumentProjet.ValueType;
  unitéPuissance: UnitéPuissance.ValueType;
  technologie: Candidature.TypeTechnologie.ValueType<AppelOffre.Technologie>;
} & Pick<
  Candidature.Dépôt.ValueType,
  | 'emailContact'
  | 'localité'
  | 'nomProjet'
  | 'nomCandidat'
  | 'puissance'
  | 'puissanceDeSite'
  | 'prixReference'
  | 'nomReprésentantLégal'
  | 'sociétéMère'
  | 'autorisation'
  | 'actionnariat'
  | 'evaluationCarboneSimplifiée'
>;

export type ConsulterÉliminéQuery = Message<
  'Éliminé.Query.ConsulterÉliminé',
  {
    identifiantProjet: string;
  },
  Option.Type<ConsulterÉliminéReadModel>
>;

export type ConsulterÉliminéDependencies = {
  find: Find;
};

export const registerConsulterÉliminéQuery = ({ find }: ConsulterÉliminéDependencies) => {
  const handler: MessageHandler<ConsulterÉliminéQuery> = async ({ identifiantProjet }) => {
    const éliminé = await find<ÉliminéEntity, CandidatureEntity>(`éliminé|${identifiantProjet}`, {
      join: { entity: 'candidature', on: 'identifiantProjet' },
    });
    if (Option.isNone(éliminé)) {
      return éliminé;
    }

    const candidatureReadModel = mapToCandidatureReadModel(éliminé.candidature);

    return mapToReadModel(éliminé, candidatureReadModel);
  };
  mediator.register('Éliminé.Query.ConsulterÉliminé', handler);
};

type MapToReadModel = (
  éliminé: ÉliminéEntity,
  candidature: Candidature.ConsulterCandidatureReadModel,
) => ConsulterÉliminéReadModel;

const mapToReadModel: MapToReadModel = (
  { identifiantProjet, notifiéLe, notifiéPar },
  candidature,
) => ({
  identifiantProjet: IdentifiantProjet.convertirEnValueType(identifiantProjet),
  notifiéLe: DateTime.convertirEnValueType(notifiéLe),
  notifiéPar: Email.convertirEnValueType(notifiéPar),

  localité: candidature.dépôt.localité,
  nomProjet: candidature.dépôt.nomProjet,
  nomCandidat: candidature.dépôt.nomCandidat,
  emailContact: candidature.dépôt.emailContact,
  nomReprésentantLégal: candidature.dépôt.nomReprésentantLégal,
  sociétéMère: candidature.dépôt.sociétéMère,
  prixReference: candidature.dépôt.prixReference,
  puissance: candidature.dépôt.puissance,
  puissanceDeSite: candidature.dépôt.puissanceDeSite,
  unitéPuissance: candidature.unitéPuissance,
  attestationDésignation: candidature.notification?.attestation,
  autorisation: candidature.dépôt.autorisation
    ? {
        date: candidature.dépôt.autorisation.date,
        numéro: candidature.dépôt.autorisation.numéro,
        type: candidature.dépôt.autorisation.type,
      }
    : undefined,
  actionnariat: candidature.dépôt.actionnariat,
  evaluationCarboneSimplifiée: candidature.dépôt.evaluationCarboneSimplifiée,
  technologie: candidature.technologie,
});
