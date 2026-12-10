import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { Email } from '@potentiel-domain/common';
import { type List, type RangeOptions, Where } from '@potentiel-domain/entity';

import { getFiltersFromSearch } from '#/getFiltersFromSearch.js';
import { Candidature, type DocumentProjet, IdentifiantProjet } from '#projet';
import type { CandidatureEntity } from '../candidature.entity.js';
import type { ConsulterCandidatureReadModel } from '../consulter/consulterCandidature.query.js';
import {
  DocumentCandidature,
  type Dépôt,
  Localité,
  TypeActionnariat,
  TypeTechnologie,
  UnitéPuissance,
} from '../index.js';
import * as StatutCandidature from '../statutCandidature.valueType.js';

export type CandidaturesListItemReadModel = {
  identifiantProjet: IdentifiantProjet.ValueType;
  statut: StatutCandidature.ValueType;
  nomProjet: Dépôt.ValueType['nomProjet'];
  nomCandidat: Dépôt.ValueType['nomCandidat'];
  nomReprésentantLégal: Dépôt.ValueType['nomReprésentantLégal'];
  emailContact: Dépôt.ValueType['emailContact'];
  puissance: number;
  prixReference: Dépôt.ValueType['prixReference'];
  evaluationCarboneSimplifiée: Dépôt.ValueType['evaluationCarboneSimplifiée'];
  localité: Localité.ValueType;
  estNotifiée: boolean;
  attestation?: DocumentProjet.ValueType;
  unitéPuissance: ConsulterCandidatureReadModel['unitéPuissance'];
  typeActionnariat?: Dépôt.ValueType['actionnariat'];
  appelOffres: string;
  période: string;
  technologie: TypeTechnologie.ValueType<AppelOffre.Technologie>;
};

export type ListerCandidaturesReadModel = Readonly<{
  items: Array<CandidaturesListItemReadModel>;
  range: RangeOptions;
  total: number;
}>;

export type ListerCandidaturesQuery = Message<
  'Candidature.Query.ListerCandidatures',
  {
    range?: RangeOptions;
    statut?: StatutCandidature.RawType;
    appelOffre?: Array<string>;
    période?: string;
    famille?: string;
    estNotifiée?: boolean;
    typeActionnariat?: Array<TypeActionnariat.RawType>;
    search?: string;
  },
  ListerCandidaturesReadModel
>;

export type ListerCandidaturesQueryDependencies = {
  list: List;
};

export const registerListerCandidaturesQuery = ({ list }: ListerCandidaturesQueryDependencies) => {
  const handler: MessageHandler<ListerCandidaturesQuery> = async ({
    range,
    statut,
    appelOffre,
    période,
    famille,
    estNotifiée,
    typeActionnariat,
    search,
  }) => {
    const { identifiantProjet, nomProjet } = getFiltersFromSearch(search);

    const {
      items,
      range: { endPosition, startPosition },
      total,
    } = await list<CandidatureEntity>('candidature', {
      where: {
        statut: Where.equal(statut),
        appelOffre: appelOffre?.length ? Where.matchAny(appelOffre) : undefined,
        période: Where.equal(période),
        famille: Where.equal(famille),
        estNotifiée: Where.equal(estNotifiée),
        actionnariat: Where.matchAny(
          Candidature.TypeActionnariat.getTypeActionnariaWhereConditionsForQuery(typeActionnariat),
        ),
        nomProjet: Where.like(nomProjet),
        identifiantProjet: Where.matchAny(identifiantProjet),
      },
      range,
      orderBy: {
        appelOffre: 'ascending',
        période: 'ascending',
        nomProjet: 'ascending',
      },
    });

    return {
      items: items.map(mapToReadModel),
      range: {
        endPosition,
        startPosition,
      },
      total,
    };
  };
  mediator.register('Candidature.Query.ListerCandidatures', handler);
};

export const mapToReadModel = ({
  identifiantProjet,
  statut,
  nomProjet,
  nomCandidat,
  nomReprésentantLégal,
  emailContact,
  puissance,
  prixReference,
  localité,
  evaluationCarboneSimplifiée,
  estNotifiée,
  notification,
  unitéPuissance,
  actionnariat,
  appelOffre,
  période,
  technologieCalculée,
}: CandidatureEntity): CandidaturesListItemReadModel => ({
  identifiantProjet: IdentifiantProjet.convertirEnValueType(identifiantProjet),
  statut: StatutCandidature.convertirEnValueType(statut),
  nomProjet,
  nomReprésentantLégal,
  emailContact: Email.convertirEnValueType(emailContact),
  puissance,
  prixReference,
  evaluationCarboneSimplifiée,
  nomCandidat,
  localité: Localité.bind(localité),
  estNotifiée,
  ...(estNotifiée &&
    notification.attestation && {
      attestation: DocumentCandidature.attestationDésignation({
        identifiantProjet,
        généréeLe: notification.attestation.généréeLe,
        attestation: notification.attestation,
      }),
    }),
  unitéPuissance: UnitéPuissance.convertirEnValueType(unitéPuissance),
  typeActionnariat: actionnariat ? TypeActionnariat.convertirEnValueType(actionnariat) : undefined,
  appelOffres: appelOffre,
  période,
  technologie: TypeTechnologie.convertirEnValueType(technologieCalculée),
});
