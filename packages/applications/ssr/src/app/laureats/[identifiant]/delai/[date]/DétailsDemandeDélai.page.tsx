import Button from '@codegouvfr/react-dsfr/Button';
import type { FC } from 'react';

import { Routes } from '@potentiel-applications/routes';
import { DateTime } from '@potentiel-domain/common';
import { mapToPlainObject, type PlainType } from '@potentiel-domain/core';
import { IdentifiantProjet, Lauréat } from '@potentiel-domain/projet';

import { Heading2 } from '@/components/atoms/headings';
import { ConfirmationAction } from '@/components/organisms/ConfirmationAction';
import { TitrePageDemande } from '@/components/organisms/demande/TitrePageDemande';
import { Timeline, type TimelineItemProps } from '@/components/organisms/timeline';
import { ActionsList } from '@/components/templates/ActionsList.template';
import { ColumnPageTemplate } from '@/components/templates/ColumnPage.template';
import { InfoBoxDemandeDélai } from '../InfoBoxDemandeDélai';
import { AccorderDemandeDélaiForm } from './accorder/AccorderDemandeDélai.form';
import { annulerDemandeDélaiAction } from './annuler/annulerDemandeDélai.action';
import { DétailsDemandeDélai } from './DétailsDemandeDélai';
import { passerEnInstructionDemandeDélaiAction } from './passer-en-instruction/passerEnInstructionDemandeDélai.action';
import { RejeterDemandeDélaiForm } from './rejeter/RejeterDemandeDélai.form';

export type DemandeDélaiActions =
  | 'annuler'
  | 'passer-en-instruction'
  | 'reprendre-instruction'
  | 'accorder'
  | 'rejeter'
  | 'corriger';

export type DétailsDemandeDélaiPageProps = {
  identifiantProjet: PlainType<IdentifiantProjet.ValueType>;
  demande: PlainType<Lauréat.Délai.ConsulterDemandeDélaiReadModel>;
  dateAchèvementPrévisionnelActuelle: PlainType<
    Lauréat.Achèvement.ConsulterAchèvementReadModel['dateAchèvementPrévisionnel']
  >;
  actions: Array<DemandeDélaiActions>;
  historique: Array<TimelineItemProps>;
  motifsDisponibles: Array<Lauréat.Délai.MotifDemandeDélai.RawType>;
};

export const DétailsDemandeDélaiPage: FC<DétailsDemandeDélaiPageProps> = ({
  identifiantProjet,
  demande,
  dateAchèvementPrévisionnelActuelle,
  actions,
  historique,
  motifsDisponibles,
}) => {
  const identifiantProjetValueType = IdentifiantProjet.bind(identifiantProjet);
  const statut = Lauréat.Délai.StatutDemandeDélai.convertirEnValueType(demande.statut.statut);
  return (
    <ColumnPageTemplate
      heading={<TitrePageDemande statut={statut.statut} titre="Demande de délai" />}
      leftColumn={
        <>
          <InfoBoxDemandeDélai motif={demande.motif.motif} />
          <DétailsDemandeDélai demande={demande} />
          <div>
            <Heading2>Historique de la demande</Heading2>
            <Timeline items={historique} />
          </div>
        </>
      }
      rightColumn={mapToActionComponents({
        actions,
        identifiantProjet: identifiantProjetValueType,
        dateDemande: DateTime.bind(demande.demandéLe),
        nombreDeMois: demande.nombreDeMois,
        dateAchèvementPrévisionnelActuelle: Lauréat.Achèvement.DateAchèvementPrévisionnel.bind(
          dateAchèvementPrévisionnelActuelle,
        ),
        motif: Lauréat.Délai.MotifDemandeDélai.bind(demande.motif),
        motifsDisponibles,
      })}
      classes={{
        left: 'flex flex-col gap-8',
        right: 'flex flex-col gap-8',
      }}
    />
  );
};

type MapToActionsComponentsProps = {
  actions: Array<DemandeDélaiActions>;
  identifiantProjet: IdentifiantProjet.ValueType;
  dateDemande: DateTime.ValueType;
  nombreDeMois: number;
  dateAchèvementPrévisionnelActuelle: Lauréat.Achèvement.DateAchèvementPrévisionnel.ValueType;
  motif: Lauréat.Délai.MotifDemandeDélai.ValueType;
  motifsDisponibles: Array<Lauréat.Délai.MotifDemandeDélai.RawType>;
};

const mapToActionComponents = ({
  identifiantProjet,
  dateDemande,
  actions,
  nombreDeMois,
  dateAchèvementPrévisionnelActuelle,
  motif,
  motifsDisponibles,
}: MapToActionsComponentsProps) => (
  <ActionsList actionsListLength={actions.length}>
    {actions.includes('passer-en-instruction') && (
      <ConfirmationAction
        action={passerEnInstructionDemandeDélaiAction}
        label="Instruire"
        buttonProps={{ priority: 'secondary' }}
        confirmation={{
          title: 'Passer la demande de délai en instruction',
          description: 'Êtes-vous sûr de vouloir passer la demande de délai en instruction ?',
        }}
        formValues={{
          identifiantProjet: identifiantProjet.formatter(),
          dateDemande: dateDemande.formatter(),
        }}
      />
    )}
    {actions.includes('reprendre-instruction') && (
      <ConfirmationAction
        action={passerEnInstructionDemandeDélaiAction}
        label="Reprendre l'instruction"
        buttonProps={{ priority: 'secondary' }}
        confirmation={{
          title: "Reprendre l'instruction de la demande de délai",
          description: "Êtes-vous sûr de vouloir reprendre l'instruction de la demande de délai ?",
        }}
        formValues={{
          identifiantProjet: identifiantProjet.formatter(),
          dateDemande: dateDemande.formatter(),
        }}
      />
    )}
    {actions.includes('accorder') && (
      <AccorderDemandeDélaiForm
        identifiantProjet={identifiantProjet.formatter()}
        dateDemande={dateDemande.formatter()}
        nombreDeMois={nombreDeMois}
        dateAchèvementPrévisionnelActuelle={mapToPlainObject(dateAchèvementPrévisionnelActuelle)}
        motif={motif.motif}
        motifsDisponibles={motifsDisponibles}
      />
    )}
    {actions.includes('rejeter') && (
      <RejeterDemandeDélaiForm
        identifiantProjet={identifiantProjet.formatter()}
        dateDemande={dateDemande.formatter()}
        motif={motif.motif}
      />
    )}
    {actions.includes('corriger') && (
      <Button
        linkProps={{
          href: Routes.Délai.corriger(identifiantProjet.formatter(), dateDemande.formatter()),
        }}
        className="block text-center shrink-0"
      >
        Corriger
      </Button>
    )}
    {actions.includes('annuler') && (
      <ConfirmationAction
        action={annulerDemandeDélaiAction}
        label="Annuler"
        buttonProps={{ priority: 'secondary' }}
        confirmation={{
          title: 'Annuler la demande de délai',
          description: 'Êtes-vous sûr de vouloir annuler la demande de délai ?',
        }}
        formValues={{
          identifiantProjet: identifiantProjet.formatter(),
          dateDemande: dateDemande.formatter(),
        }}
      />
    )}
  </ActionsList>
);
