import Badge from '@codegouvfr/react-dsfr/Badge';
import Button from '@codegouvfr/react-dsfr/Button';
import type { FC } from 'react';

import { Routes } from '@potentiel-applications/routes';
import { DateTime } from '@potentiel-domain/common';
import type { PlainType } from '@potentiel-domain/core';
import { IdentifiantProjet, Lauréat } from '@potentiel-domain/projet';

import { FormattedDate } from '@/components/atoms/FormattedDate';
import { Icon } from '@/components/atoms/Icon';
import { ListItem } from '@/components/molecules/ListItem';
import { PPABadge } from '@/components/molecules/projet/lauréat/PPABadge';
import { StatutLauréatBadge } from '@/components/molecules/projet/lauréat/StatutLauréatBadge';
import { ProjectListItemHeading } from '@/components/molecules/projet/liste/ProjectListItemHeading';

export type DossierRaccordementListItemProps = PlainType<
  Lauréat.Raccordement.ListerDossierRaccordementReadModel['items'][number]
>;

export const DossierRaccordementListItem: FC<DossierRaccordementListItemProps> = ({
  identifiantProjet,
  nomProjet,
  localité: { codePostal, commune, département, région },
  référenceDossier,
  dateMiseEnService,
  raisonSocialeGestionnaireRéseau,
  puissance,
  statutProjet,
  dateAchèvement,
  estPartiEnPPA,
}) => (
  <ListItem
    heading={
      <ProjectListItemHeading
        nomProjet={nomProjet}
        identifiantProjet={identifiantProjet}
        prefix="Projet lauréat"
        badgeStatutProjet={
          <div className="flex gap-1">
            <StatutLauréatBadge statut={Lauréat.StatutLauréat.bind(statutProjet).formatter()} />
            {estPartiEnPPA && <PPABadge />}
          </div>
        }
      />
    }
    actions={
      <div className="flex md:flex-col items-end gap-2">
        <Button
          className="md:flex ml-auto"
          linkProps={{
            href: Routes.Raccordement.détail(IdentifiantProjet.bind(identifiantProjet).formatter()),
          }}
          aria-label={`Consulter le dossier de raccordement ${référenceDossier.référence}`}
        >
          Consulter
        </Button>
      </div>
    }
  >
    <div className="mt-4">
      <Icon id="fr-icon-map-pin-2-line" title="Commune du site de production" size="sm" />{' '}
      <span className="italic">
        {codePostal} {commune}, {département}, {région}
      </span>
    </div>
    <div className="mt-4">
      <div>
        <Icon id="fr-icon-flashlight-line" title="Puissance" size="sm" /> Puissance :{' '}
        <span className="font-bold">{puissance}</span>
      </div>
      <div>
        <Icon id="fr-icon-building-line" title="Gestionnaire Réseau" size="sm" /> Gestionnaire
        Réseau : <span className="font-bold">{raisonSocialeGestionnaireRéseau}</span>
      </div>
      <div>
        <Icon id="ri-price-tag-3-line" title="Référence du dossier" size="sm" /> Référence du
        dossier : <span className="font-bold">{référenceDossier.référence}</span>
      </div>
      <div>
        <Icon id="fr-icon-calendar-line" title="Date de mise en service" size="sm" /> Date de mise
        en service :{' '}
        {dateMiseEnService ? (
          <FormattedDate
            className="font-bold"
            date={DateTime.bind(dateMiseEnService).formatter()}
          />
        ) : (
          <Badge noIcon small className="mx-1" severity="info">
            Non transmise
          </Badge>
        )}
      </div>
      {dateAchèvement && (
        <div>
          <Icon id="fr-icon-calendar-check-line" title="Date d'achèvement" size="sm" /> Date
          d'achèvement :{' '}
          <FormattedDate className="font-bold" date={DateTime.bind(dateAchèvement).formatter()} />
        </div>
      )}
    </div>
  </ListItem>
);
