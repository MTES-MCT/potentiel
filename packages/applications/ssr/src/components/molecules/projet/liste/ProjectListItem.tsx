import type { FC } from 'react';

import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { Email } from '@potentiel-domain/common';
import type { PlainType } from '@potentiel-domain/core';
import { Candidature, type IdentifiantProjet } from '@potentiel-domain/projet';

import { getActionnariatTypeLabel } from '@/app/_helpers';
import { Icon } from '@/components/atoms/Icon';
import { ListItem } from '@/components/molecules/ListItem';
import { ProjectListItemHeading } from '@/components/molecules/projet/liste/ProjectListItemHeading';
import { ChiffresClésProjet } from '../ChiffresClésProjet';
import * as symbols from './ProjectListLegendAndSymbols';

export type ProjectListItemProps = {
  identifiantProjet: PlainType<IdentifiantProjet.ValueType>;
  nomProjet: string;
  localité: PlainType<Candidature.Localité.ValueType>;
  producteur: string;
  email: PlainType<Email.ValueType>;
  nomReprésentantLégal: string;
  puissance: {
    valeur: number;
    unité: PlainType<Candidature.UnitéPuissance.ValueType>;
  };
  prixReference: number;
  evaluationCarboneSimplifiée: number;
  typeActionnariat?: PlainType<Candidature.TypeActionnariat.ValueType>;
  technologie: PlainType<Candidature.TypeTechnologie.ValueType<AppelOffre.Technologie>>;
  statutBadge?: React.ReactNode;
  actions?: React.ReactNode;
};

export const ProjectListItem: FC<ProjectListItemProps> = ({
  identifiantProjet,
  nomProjet,
  localité,
  producteur,
  email,
  nomReprésentantLégal,
  puissance,
  prixReference,
  evaluationCarboneSimplifiée,
  typeActionnariat,
  statutBadge,
  actions,
  technologie,
}) => (
  <ListItem
    heading={
      <ProjectListItemHeading
        nomProjet={nomProjet}
        badgeStatutProjet={statutBadge}
        identifiantProjet={identifiantProjet}
        technologie={technologie.type}
        prefix="Projet"
      />
    }
    actions={actions}
  >
    <div className="flex flex-col gap-4 md:flex-row md:items-center justify-between w-full">
      <div className="flex md:flex-1 flex-col gap-1 text-sm">
        <div className="flex items-start gap-2">
          <Icon
            id={symbols.localité.iconId}
            title={symbols.localité.description}
            ariaLabel={symbols.localité.description}
            className={symbols.localité.iconColor}
            size="sm"
          />
          <div>
            {localité.commune}, {localité.département}, {localité.région}
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Icon
            id={symbols.nomProducteur.iconId}
            title={symbols.nomProducteur.description}
            ariaLabel={symbols.nomProducteur.description}
            className={symbols.nomProducteur.iconColor}
            size="sm"
          />
          {producteur}
        </div>
        <div className="flex items-start gap-2">
          <Icon
            id={symbols.représentantLégal.iconId}
            title={symbols.représentantLégal.description}
            ariaLabel={symbols.représentantLégal.description}
            className={symbols.représentantLégal.iconColor}
            size="sm"
          />
          {nomReprésentantLégal}
        </div>
        <div className="flex items-start gap-2">
          <Icon
            id={symbols.email.iconId}
            title={symbols.email.description}
            ariaLabel={symbols.email.description}
            className={symbols.email.iconColor}
            size="sm"
          />
          {Email.bind(email).formatter()}
        </div>
        {typeActionnariat && (
          <div className="flex items-start gap-2">
            <Icon
              id={symbols.typeActionnariat.iconId}
              title={symbols.typeActionnariat.description}
              size="sm"
            />
            {getActionnariatTypeLabel(
              Candidature.TypeActionnariat.bind(typeActionnariat).formatter(),
            )}
          </div>
        )}
      </div>
      <ChiffresClésProjet
        puissance={{
          valeur: puissance.valeur,
          unité: Candidature.UnitéPuissance.bind(puissance.unité).formatter(),
        }}
        prixRéférence={prixReference}
        évaluationCarboneSimplifiée={evaluationCarboneSimplifiée}
      />
    </div>
  </ListItem>
);
