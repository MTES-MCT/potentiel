import Button from '@codegouvfr/react-dsfr/Button';
import type { FC } from 'react';

import { Routes } from '@potentiel-applications/routes';
import { DateTime } from '@potentiel-domain/common';
import type { PlainType } from '@potentiel-domain/core';
import { IdentifiantProjet, Lauréat } from '@potentiel-domain/projet';
import type { Role } from '@potentiel-domain/utilisateur';

import { Heading2 } from '@/components/atoms/headings';
import { ConfirmationAction } from '@/components/organisms/ConfirmationAction';
import { TitrePageDemande } from '@/components/organisms/demande/TitrePageDemande';
import { Timeline, type TimelineItemProps } from '@/components/organisms/timeline';
import { ActionsList } from '@/components/templates/ActionsList.template';
import { ColumnPageTemplate } from '@/components/templates/ColumnPage.template';
import { AccorderChangementReprésentantLégalForm } from './accorder/AccorderChangementReprésentantLégal.form';
import { annulerChangementReprésentantLégalAction } from './annuler/annulerChangementReprésentantLégal.action';
import { DétailsChangementReprésentantLégal } from './DétailsChangementReprésentantLégal';
import { InfoBoxDemandeEnCours } from './InfoBoxDemandeEnCours';
import { RejeterChangementReprésentantLégalForm } from './rejeter/RejeterChangementReprésentantLégal.form';

export type AvailableChangementReprésentantLégalAction =
  | 'accorder'
  | 'rejeter'
  | 'annuler'
  | 'corriger'
  | 'enregistrer-changement';

export type DétailsChangementReprésentantLégalPageProps =
  PlainType<Lauréat.ReprésentantLégal.ConsulterChangementReprésentantLégalReadModel> & {
    identifiantProjet: PlainType<IdentifiantProjet.ValueType>;
    role: PlainType<Role.ValueType>;
    actions: ReadonlyArray<AvailableChangementReprésentantLégalAction>;
    historique: Array<TimelineItemProps>;
    dateDemandeEnCoursSiDifférente?: string;
  };

export const DétailsChangementReprésentantLégalPage: FC<
  DétailsChangementReprésentantLégalPageProps
> = ({ identifiantProjet, demande, actions, historique, dateDemandeEnCoursSiDifférente }) => {
  const idProjet = IdentifiantProjet.bind(identifiantProjet).formatter();
  const statut = Lauréat.ReprésentantLégal.StatutChangementReprésentantLégal.convertirEnValueType(
    demande.statut.statut,
  );

  return (
    <ColumnPageTemplate
      heading={
        <TitrePageDemande
          statut={statut.statut}
          titre={
            statut.estInformationEnregistrée()
              ? 'Changement de représentant légal'
              : 'Demande de changement de représentant légal'
          }
        />
      }
      leftColumn={
        <>
          <DétailsChangementReprésentantLégal
            demandéeLe={demande.demandéeLe}
            demandéePar={demande.demandéePar}
            nomReprésentantLégal={demande.nomReprésentantLégal}
            typeReprésentantLégal={demande.typeReprésentantLégal}
            pièceJustificative={demande.pièceJustificative}
            autoritéCompétente={demande.autoritéCompétente}
            statut={demande.statut}
            accord={demande.accord}
            rejet={demande.rejet}
          />
          <div>
            <Heading2>Historique</Heading2>
            <Timeline items={historique} />
          </div>
        </>
      }
      rightColumn={
        <>
          {dateDemandeEnCoursSiDifférente && (
            <InfoBoxDemandeEnCours
              lien={Routes.ReprésentantLégal.changement.détails(
                idProjet,
                dateDemandeEnCoursSiDifférente,
              )}
            />
          )}
          {mapToActionComponents({
            actions,
            identifiantProjet: idProjet,
            typeReprésentantLégal: Lauréat.ReprésentantLégal.TypeReprésentantLégal.bind({
              type: demande.typeReprésentantLégal.type,
            }).formatter(),
            nomReprésentantLégal: demande.nomReprésentantLégal,
            dateDemande: DateTime.bind(demande.demandéeLe).formatter(),
          })}
        </>
      }
      classes={{
        left: 'flex flex-col gap-8',
        right: 'flex flex-col gap-8',
      }}
    />
  );
};

type MapToActionsComponentsProps = {
  actions: ReadonlyArray<AvailableChangementReprésentantLégalAction>;
  identifiantProjet: string;
  typeReprésentantLégal: Lauréat.ReprésentantLégal.TypeReprésentantLégal.RawType;
  nomReprésentantLégal: string;
  dateDemande: string;
};

const mapToActionComponents = ({
  actions,
  identifiantProjet,
  typeReprésentantLégal,
  nomReprésentantLégal,
  dateDemande,
}: MapToActionsComponentsProps) => (
  <ActionsList actionsListLength={actions.length}>
    {actions.includes('enregistrer-changement') && (
      <Button
        priority="secondary"
        linkProps={{
          href: Routes.ReprésentantLégal.changement.enregistrer(identifiantProjet),
        }}
      >
        Faire une nouvelle déclaration de changement
      </Button>
    )}
    {actions.includes('accorder') && (
      <AccorderChangementReprésentantLégalForm
        identifiantProjet={identifiantProjet}
        typeReprésentantLégal={typeReprésentantLégal}
        nomReprésentantLégal={nomReprésentantLégal}
      />
    )}
    {actions.includes('rejeter') && (
      <RejeterChangementReprésentantLégalForm identifiantProjet={identifiantProjet} />
    )}
    {actions.includes('corriger') && (
      <Button
        priority="secondary"
        linkProps={{
          href: Routes.ReprésentantLégal.changement.corriger(identifiantProjet, dateDemande),
        }}
        className="block text-center shrink-0"
      >
        Corriger
      </Button>
    )}
    {actions.includes('annuler') && (
      <ConfirmationAction
        action={annulerChangementReprésentantLégalAction}
        label="Annuler"
        buttonProps={{ priority: 'secondary', className: 'block text-center shrink-0' }}
        confirmation={{
          title: 'Annuler le changement de représentant légal',
          description:
            'Êtes-vous sûr de vouloir annuler cette demande de changement de représentant légal ?',
        }}
        formValues={{ identifiantProjet }}
      />
    )}
  </ActionsList>
);
