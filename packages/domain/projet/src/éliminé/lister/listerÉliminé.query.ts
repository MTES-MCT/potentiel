import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { Email } from '@potentiel-domain/common';
import { type Joined, type List, type RangeOptions, Where } from '@potentiel-domain/entity';

import { getFiltersFromSearch } from '#/getFiltersFromSearch.js';
import { type CandidatureEntity, Localité, TypeTechnologie } from '#candidature';
import { Candidature, type GetScopeProjetUtilisateur, IdentifiantProjet } from '#projet';
import type { ÉliminéEntity } from '../éliminé.entity.js';

type ÉliminéListItemReadModel = {
  identifiantProjet: IdentifiantProjet.ValueType;
  nomProjet: string;
  localité: Localité.ValueType;
  producteur: Candidature.ConsulterCandidatureReadModel['dépôt']['nomCandidat'];
  email: Email.ValueType;
  nomReprésentantLégal: Candidature.ConsulterCandidatureReadModel['dépôt']['nomReprésentantLégal'];
  puissance: {
    unité: Candidature.UnitéPuissance.ValueType;
    valeur: Candidature.ConsulterCandidatureReadModel['dépôt']['puissance'];
  };
  prixReference: Candidature.ConsulterCandidatureReadModel['dépôt']['prixReference'];
  evaluationCarboneSimplifiée: Candidature.ConsulterCandidatureReadModel['dépôt']['evaluationCarboneSimplifiée'];
  typeActionnariat?: Candidature.TypeActionnariat.ValueType;
  technologie: Candidature.TypeTechnologie.ValueType<AppelOffre.Technologie>;
};

export type ListerÉliminéReadModel = {
  items: ReadonlyArray<ÉliminéListItemReadModel>;
  range: RangeOptions;
  total: number;
};

export type ListerÉliminéQuery = Message<
  'Éliminé.Query.ListerÉliminé',
  {
    utilisateur: Email.RawType;
    range: RangeOptions;
    appelOffre?: Array<string>;
    periode?: string;
    famille?: string;
    typeActionnariat?: Array<Candidature.TypeActionnariat.RawType>;
    search?: string;
  },
  ListerÉliminéReadModel
>;

export type ListerÉliminéDependencies = {
  list: List;
  getScopeProjetUtilisateur: GetScopeProjetUtilisateur;
};

export const registerListerÉliminéQuery = ({
  list,
  getScopeProjetUtilisateur,
}: ListerÉliminéDependencies) => {
  const handler: MessageHandler<ListerÉliminéQuery> = async ({
    utilisateur,
    appelOffre,
    periode,
    famille,
    search,
    range,
    typeActionnariat,
  }) => {
    const { identifiantProjet, nomProjet } = getFiltersFromSearch(search);

    const scope = await getScopeProjetUtilisateur(Email.convertirEnValueType(utilisateur), {
      identifiantProjets: identifiantProjet,
    });

    const éliminés = await list<CandidatureEntity, [ÉliminéEntity, AppelOffre.AppelOffreEntity]>(
      'candidature',
      {
        range,
        orderBy: {
          nomProjet: 'ascending',
        },
        where: {
          identifiantProjet: Where.matchAny(scope.identifiantProjets),
          appelOffre: appelOffre?.length ? Where.matchAny(appelOffre) : undefined,
          période: Where.equal(periode),
          famille: Where.equal(famille),
          nomProjet: Where.like(nomProjet),
          localité: { région: Where.matchAny(scope.régions) },
          actionnariat: Where.matchAny(
            Candidature.TypeActionnariat.getTypeActionnariaWhereConditionsForQuery(
              typeActionnariat,
            ),
          ),
        },
        join: [
          {
            entity: 'éliminé',
            on: 'identifiantProjet',
          },
          {
            entity: 'appel-offre',
            on: 'appelOffre',
          },
        ],
      },
    );

    return {
      ...éliminés,
      items: éliminés.items.map((éliminé) => mapToReadModel(éliminé)),
    };
  };

  mediator.register('Éliminé.Query.ListerÉliminé', handler);
};

type MapToReadModelProps = (
  args: CandidatureEntity & Joined<ÉliminéEntity>,
) => ÉliminéListItemReadModel;

const mapToReadModel: MapToReadModelProps = ({
  identifiantProjet,
  nomProjet,
  localité,
  nomReprésentantLégal,
  nomCandidat: producteur,
  puissance,
  unitéPuissance,
  emailContact,
  prixReference,
  evaluationCarboneSimplifiée,
  actionnariat,
  technologieCalculée,
}) => {
  const identifiantProjetValueType = IdentifiantProjet.convertirEnValueType(identifiantProjet);

  return {
    identifiantProjet: identifiantProjetValueType,
    nomProjet,
    localité: Localité.bind(localité),
    producteur,
    email: Email.convertirEnValueType(emailContact),
    nomReprésentantLégal,
    puissance: {
      unité: Candidature.UnitéPuissance.convertirEnValueType(unitéPuissance),
      valeur: puissance,
    },
    prixReference,
    evaluationCarboneSimplifiée,
    typeActionnariat: actionnariat
      ? Candidature.TypeActionnariat.convertirEnValueType(actionnariat)
      : undefined,
    technologie: TypeTechnologie.convertirEnValueType(technologieCalculée),
  };
};
