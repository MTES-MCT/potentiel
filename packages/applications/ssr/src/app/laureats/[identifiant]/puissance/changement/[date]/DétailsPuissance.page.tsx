import Button from '@codegouvfr/react-dsfr/Button';
import type { FC } from 'react';

import { Routes } from '@potentiel-applications/routes';
import type { PlainType } from '@potentiel-domain/core';
import { IdentifiantProjet, Lauréat } from '@potentiel-domain/projet';

import { Heading2 } from '@/components/atoms/headings';
import { ConfirmationAction } from '@/components/organisms/ConfirmationAction';
import { TitrePageDemande } from '@/components/organisms/demande/TitrePageDemande';
import { Timeline, type TimelineItemProps } from '@/components/organisms/timeline';
import { ActionsList } from '@/components/templates/ActionsList.template';
import { ColumnPageTemplate } from '@/components/templates/ColumnPage.template';
import { AccorderChangementPuissanceForm } from './accorder/AccorderChangementPuissance.form';
import { annulerChangementPuissanceAction } from './annuler/annulerChangementPuissance.action';
import { DétailsChangementPuissance } from './DétailsChangementPuissance';
import { InfoBoxDemandeEnCours } from './InfoBoxDemandeEnCours';
import { RejeterChangementPuissanceForm } from './rejeter/RejeterChangementPuissance.form';

export type ChangementPuissanceActions = 'annuler' | 'demander' | 'accorder' | 'rejeter';

export type DétailsPuissancePageProps = {
  identifiantProjet: PlainType<IdentifiantProjet.ValueType>;
  demande: PlainType<Lauréat.Puissance.ConsulterChangementPuissanceReadModel['demande']>;
  puissanceInitiale: number;
  unitéPuissance: string;
  actions: Array<ChangementPuissanceActions>;
  dateDemandeEnCours?: string;
  historique: Array<TimelineItemProps>;
  autoritéCompétente?: PlainType<Lauréat.Puissance.AutoritéCompétente.ValueType>;
};

export const DétailsPuissancePage: FC<DétailsPuissancePageProps> = ({
  identifiantProjet,
  demande,
  unitéPuissance,
  puissanceInitiale,
  actions,
  dateDemandeEnCours,
  historique,
  autoritéCompétente,
}) => {
  const statut = Lauréat.Puissance.StatutChangementPuissance.bind(demande.statut.statut);

  return (
    <ColumnPageTemplate
      heading={
        <TitrePageDemande
          statut={statut.statut}
          titre={
            statut.estInformationEnregistrée()
              ? 'Changement de puissance'
              : 'Demande de changement de puissance'
          }
        />
      }
      leftColumn={
        <>
          {dateDemandeEnCours && dateDemandeEnCours !== demande.demandéeLe.date && (
            <InfoBoxDemandeEnCours
              identifiantProjet={identifiantProjet}
              dateDemandeEnCours={dateDemandeEnCours}
            />
          )}
          <DétailsChangementPuissance
            demande={demande}
            unitéPuissance={unitéPuissance}
            puissanceInitiale={puissanceInitiale}
            statut={statut}
            autoritéCompétente={autoritéCompétente}
          />
          <div className="mb-4">
            <Heading2>Historique</Heading2>
            <Timeline items={historique} />
          </div>
        </>
      }
      rightColumn={mapToActionComponents({
        actions,
        identifiantProjet: IdentifiantProjet.bind(identifiantProjet).formatter(),
        estÀLaBaisse: demande.nouvellePuissance < puissanceInitiale,
      })}
      classes={{
        left: 'flex flex-col gap-8',
        right: 'flex flex-col gap-8',
      }}
    />
  );
};

type MapToActionsComponentsProps = {
  actions: ReadonlyArray<ChangementPuissanceActions>;
  identifiantProjet: string;
  estÀLaBaisse: boolean;
};

const mapToActionComponents = ({
  actions,
  identifiantProjet,
  estÀLaBaisse,
}: MapToActionsComponentsProps) => (
  <ActionsList actionsListLength={actions.length}>
    {actions.includes('accorder') && (
      <AccorderChangementPuissanceForm
        identifiantProjet={identifiantProjet}
        estÀLaBaisse={estÀLaBaisse}
      />
    )}
    {actions.includes('rejeter') && (
      <RejeterChangementPuissanceForm
        identifiantProjet={identifiantProjet}
        estÀLaBaisse={estÀLaBaisse}
      />
    )}
    {actions.includes('demander') && (
      <Button
        priority="secondary"
        className="whitespace-nowrap shrink-0"
        linkProps={{
          href: Routes.Puissance.changement.demander(identifiantProjet),
        }}
      >
        Faire une nouvelle demande de changement
      </Button>
    )}
    {actions.includes('annuler') && (
      <ConfirmationAction
        action={annulerChangementPuissanceAction}
        label="Annuler"
        buttonProps={{ priority: 'secondary' }}
        confirmation={{
          title: 'Annuler ce changement de puissance',
          description: 'Êtes-vous sûr de vouloir annuler ce changement de puissance ?',
        }}
        formValues={{ identifiantProjet }}
      />
    )}
  </ActionsList>
);
