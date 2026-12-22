import Notice from '@codegouvfr/react-dsfr/Notice';
import type { FC } from 'react';

import { DateTime, Email } from '@potentiel-domain/common';
import type { PlainType } from '@potentiel-domain/core';
import type { Éliminé } from '@potentiel-domain/projet';

import { DisplayAuteur } from '@/components/atoms/demande/DisplayAuteur';
import { FormattedDate } from '@/components/atoms/FormattedDate';
import { Heading1, Heading2 } from '@/components/atoms/headings';
import { ConfirmationAction } from '@/components/organisms/ConfirmationAction';
import { StatutDemandeBadge } from '@/components/organisms/demande/StatutDemandeBadge';
import { Timeline, type TimelineItemProps } from '@/components/organisms/timeline';
import { ActionsList } from '@/components/templates/ActionsList.template';
import { ColumnPageTemplate } from '@/components/templates/ColumnPage.template';
import { AccorderRecours } from './accorder/AccorderRecours.form';
import { annulerRecoursAction } from './annuler/annulerRecours.action';
import { archiverRecoursAction } from './archiver/archiverRecours.action';
import { désarchiverRecoursAction } from './archiver/désarchiverRecours.action';
import { passerRecoursEnInstructionAction } from './passerEnInstruction/passerRecoursEnInstruction.action';
import { RejeterRecours } from './rejeter/RejeterRecours.form';

export type AvailableRecoursAction =
  | 'accorder'
  | 'rejeter'
  | 'annuler'
  | 'archiver'
  | 'désarchiver'
  | 'passer-en-instruction'
  | 'reprendre-instruction';

export type DétailsRecoursPageProps = {
  identifiantProjet: string;
  recours: PlainType<Éliminé.Recours.ConsulterDemandeRecoursReadModel>;
  historique: Array<TimelineItemProps>;
  actions: ReadonlyArray<AvailableRecoursAction>;
};

export const DétailsRecoursPage: FC<DétailsRecoursPageProps> = ({
  identifiantProjet,
  recours,
  historique,
  actions,
}) => (
  <ColumnPageTemplate
    heading={<Heading1>Demande de recours</Heading1>}
    leftColumn={
      <>
        <div className="flex flex-row gap-4 items-center">
          <Heading2>Détails</Heading2>
          <StatutDemandeBadge statut={recours.statut.statut} />
        </div>
        <div className="flex flex-col gap-2">
          <div className="text-xs italic">
            Demandé le{' '}
            <FormattedDate
              className="font-semibold"
              date={DateTime.bind(recours.demande.demandéLe).formatter()}
            />
            <DisplayAuteur email={Email.bind(recours.demande.demandéPar)} />
          </div>
          <div className="flex gap-2">
            <div className="whitespace-nowrap">Explications :</div>
            <blockquote className="font-semibold italic">"{recours.demande.raison}"</blockquote>
          </div>
          <div>
            <span className="font-medium">Autorité compétente pour l'instruction :</span>{' '}
            {recours.autoritéCompétente?.autoritéCompétente.toLocaleUpperCase()}
          </div>
        </div>
        <div className="mb-4">
          <Heading2>Historique</Heading2>
          <Timeline items={historique} />
        </div>
      </>
    }
    rightColumn={mapToActionComponents({
      actions,
      identifiantProjet,
      date: recours.demande.demandéLe,
    })}
    classes={{
      left: 'flex flex-col gap-4',
      right: 'flex flex-col gap-8',
    }}
  />
);

type MapToActionsComponentsProps = {
  actions: ReadonlyArray<AvailableRecoursAction>;
  identifiantProjet: string;
  date: PlainType<DateTime.ValueType>;
};

const mapToActionComponents = ({
  actions,
  identifiantProjet,
  date,
}: MapToActionsComponentsProps) => (
  <ActionsList actionsListLength={actions.length}>
    {actions.includes('passer-en-instruction') && (
      <ConfirmationAction
        action={passerRecoursEnInstructionAction}
        label="Instruire"
        confirmation={{
          title: 'Passer le recours en instruction',
          description: 'Êtes-vous sûr de vouloir passer ce recours en instruction ?',
        }}
        formValues={{ identifiantProjet }}
      />
    )}
    {actions.includes('reprendre-instruction') && (
      <ConfirmationAction
        action={passerRecoursEnInstructionAction}
        label="Reprendre l'instruction"
        confirmation={{
          title: "Reprendre l'instruction du recours",
          description: "Êtes-vous sûr de vouloir reprendre l'instruction du recours ?",
        }}
        formValues={{ identifiantProjet }}
      />
    )}
    {actions.includes('accorder') && (
      <AccorderRecours identifiantProjet={identifiantProjet} date={date} />
    )}
    {actions.includes('rejeter') && (
      <RejeterRecours identifiantProjet={identifiantProjet} date={date} />
    )}
    {actions.includes('annuler') && (
      <ConfirmationAction
        action={annulerRecoursAction}
        label="Annuler"
        buttonProps={{ priority: 'secondary' }}
        confirmation={{
          title: 'Annuler le recours',
          description: 'Êtes-vous sûr de vouloir annuler ce recours ?',
        }}
        formValues={{ identifiantProjet }}
      />
    )}
    {actions.includes('archiver') && (
      <ConfirmationAction
        label="Archiver"
        buttonProps={{ priority: 'secondary' }}
        confirmation={{
          title: 'Archiver la demande',
          description: (
            <div className="flex flex-col gap-2">
              <Notice
                description={
                  <>L'archivage rend cette demande inactive. Aucune notification ne sera envoyée.</>
                }
                title=""
              />
              <span>Êtes-vous sûr de vouloir archiver cette demande ?</span>
            </div>
          ),
        }}
        action={archiverRecoursAction}
        formValues={{
          identifiantProjet,
          demandéLe: date.date,
        }}
      />
    )}
    {actions.includes('désarchiver') && (
      <ConfirmationAction
        label="Désarchiver"
        buttonProps={{ priority: 'secondary' }}
        confirmation={{
          title: 'Désarchiver la demande',
          description: 'Êtes-vous sûr de vouloir désarchiver cette demande ?',
        }}
        action={désarchiverRecoursAction}
        formValues={{
          identifiantProjet,
          demandéLe: date.date,
        }}
      />
    )}
  </ActionsList>
);
