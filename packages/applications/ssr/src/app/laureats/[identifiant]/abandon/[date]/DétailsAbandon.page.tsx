import Notice from '@codegouvfr/react-dsfr/Notice';
import type { FC } from 'react';

import { Routes } from '@potentiel-applications/routes';
import { DateTime, Email } from '@potentiel-domain/common';
import type { PlainType } from '@potentiel-domain/core';
import { DocumentProjet, type Lauréat } from '@potentiel-domain/projet';

import { DisplayAuteur } from '@/components/atoms/demande/DisplayAuteur';
import { FormattedDate } from '@/components/atoms/FormattedDate';
import { DownloadDocument } from '@/components/atoms/form/document';
import { Heading2 } from '@/components/atoms/headings';
import { DisplayRaisonChangement } from '@/components/atoms/historique/DisplayRaisonChangement';
import { ConfirmationAction } from '@/components/organisms/ConfirmationAction';
import { TitrePageDemande } from '@/components/organisms/demande/TitrePageDemande';
import { Timeline, type TimelineItemProps } from '@/components/organisms/timeline';
import { ActionsList } from '@/components/templates/ActionsList.template';
import { ColumnPageTemplate } from '@/components/templates/ColumnPage.template';
import { StatutPreuveRecandidatureBadge } from '../transmettre-preuve-recandidature/StatutPreuveRecandidatureBadge';
import {
  TransmettrePreuveRecandidatureForm,
  type TransmettrePreuveRecandidatureFormProps,
} from '../transmettre-preuve-recandidature/TransmettrePreuveRecandidature.form';
import { AlerteAnnulationPPA } from './AlerteAnnulationPPA';
import { AccorderAbandonAvecRecandidatureForm } from './accorder/AccorderAbandonAvecRecandidature.form';
import { AccorderAbandonSansRecandidatureForm } from './accorder/AccorderAbandonSansRecandidature.form';
import { annulerAbandonAction } from './annuler/annulerAbandon.action';
import { archiverAbandonAction } from './archiver/archiverAbandon.action';
import { confirmerAbandonAction } from './confirmer/confirmerAbandon.action';
import { désarchiverAbandonAction } from './désarchiver/désarchiverAbandon.action';
import { InfoBoxMainlevéeSiAbandonAccordé } from './InfoBoxMainlevéeSiAbandonAccordé';
import { passerAbandonEnInstructionAction } from './passerEnInstruction/passerAbandonEnInstruction.action';
import { RejeterAbandonForm } from './rejeter/RejeterAbandon.form';

type AvailableActions = Array<
  | 'demander-confirmation'
  | 'confirmer'
  | 'annuler'
  | 'archiver'
  | 'désarchiver'
  | 'accorder-avec-recandidature'
  | 'accorder-sans-recandidature'
  | 'rejeter'
  | 'transmettre-preuve-recandidature'
  | 'passer-en-instruction'
  | 'reprendre-instruction'
>;

type AvailableInformation = 'demande-de-mainlevée' | 'demande-abandon-pour-recandidature';

export type DétailsAbandonPageProps = {
  identifiantProjet: string;
  abandon: PlainType<Lauréat.Abandon.ConsulterDemandeAbandonReadModel>;
  projetsÀSélectionner: TransmettrePreuveRecandidatureFormProps['projetsÀSélectionner'];
  informations: Array<AvailableInformation>;
  historique: Array<TimelineItemProps>;
  actions: AvailableActions;
  estPPA: boolean;
  ppaSignaléLorsDeLaDemande?: true;
  afficherNoticeAttestationGarantiesFinancièresÀConstituer: boolean;
  afficherChampMainlevéeGarantiesFinancières: boolean;
};

export const DétailsAbandonPage: FC<DétailsAbandonPageProps> = ({
  identifiantProjet,
  abandon,
  actions,
  informations,
  projetsÀSélectionner,
  historique,
  estPPA,
  ppaSignaléLorsDeLaDemande,
  afficherNoticeAttestationGarantiesFinancièresÀConstituer,
  afficherChampMainlevéeGarantiesFinancières,
}) => (
  <ColumnPageTemplate
    heading={<TitrePageDemande statut={abandon.statut.statut} titre="Demande d'abandon" />}
    leftColumn={
      <>
        <div className="flex flex-row gap-4">
          <Heading2>Détails</Heading2>
        </div>
        <div className="flex flex-col gap-2">
          <div className="text-xs italic gap-2 font-semibold">
            Demandé le <FormattedDate date={DateTime.bind(abandon.demande.demandéLe).formatter()} />
            <DisplayAuteur email={Email.bind(abandon.demande.demandéPar)} />
          </div>
          {abandon.demande.accord?.accordéLe && abandon.demande.recandidature && (
            <div>
              Abandon avec recandidature :{' '}
              <StatutPreuveRecandidatureBadge
                statut={abandon.demande.recandidature.statut.statut}
              />
            </div>
          )}
        </div>
        <DisplayRaisonChangement
          raison={abandon.demande.raison}
          className="whitespace-nowrap font-semibold"
        />
        <div className="flex flex-wrap gap-2">
          <div className="whitespace-nowrap font-semibold">
            Autorité compétente pour l'instruction :
          </div>
          {abandon.demande.autoritéCompétente.autoritéCompétente.toLocaleUpperCase()}
        </div>
        {abandon.demande.pièceJustificative ? (
          <div className="flex gap-2">
            <div className="font-medium whitespace-nowrap">Pièce(s) justificative(s) :</div>
            <DownloadDocument
              className="mb-0"
              label="Télécharger la pièce justificative"
              format={abandon.demande.pièceJustificative.format}
              url={Routes.Document.télécharger(
                DocumentProjet.bind(abandon.demande.pièceJustificative).formatter(),
              )}
            />
          </div>
        ) : null}
        <div className="mb-4">
          <Heading2>Historique</Heading2>
          <Timeline items={historique} />
        </div>
      </>
    }
    rightColumn={
      <>
        {mapToActionComponents({
          actions,
          identifiantProjet,
          projetsÀSélectionner,
          dateDemande: abandon.demande.demandéLe.date,
          estPPA,
          ppaSignaléLorsDeLaDemande,
          afficherChampMainlevéeGarantiesFinancières: afficherChampMainlevéeGarantiesFinancières,
          afficherNoticeAttestationGarantiesFinancièresÀConstituer:
            afficherNoticeAttestationGarantiesFinancièresÀConstituer,
        })}
        {mapToInformationsComponents({
          informations,
          identifiantProjet,
        })}
      </>
    }
    classes={{
      left: 'flex flex-col gap-4',
      right: 'flex flex-col gap-8',
    }}
  />
);

type MapToActionsComponentsProps = {
  actions: AvailableActions;
  identifiantProjet: string;
  projetsÀSélectionner: DétailsAbandonPageProps['projetsÀSélectionner'];
  dateDemande: string;
  estPPA: boolean;
  ppaSignaléLorsDeLaDemande?: true;
  afficherChampMainlevéeGarantiesFinancières: boolean;
  afficherNoticeAttestationGarantiesFinancièresÀConstituer: boolean;
};

const mapToActionComponents = ({
  actions,
  identifiantProjet,
  projetsÀSélectionner,
  dateDemande,
  estPPA,
  ppaSignaléLorsDeLaDemande,
  afficherChampMainlevéeGarantiesFinancières,
  afficherNoticeAttestationGarantiesFinancièresÀConstituer,
}: MapToActionsComponentsProps) => {
  const ppaSignaléLorsDeLaDemandeEtToujoursActif = !!ppaSignaléLorsDeLaDemande && estPPA;

  return (
    <ActionsList actionsListLength={actions.length}>
      {actions.includes('passer-en-instruction') && (
        <ConfirmationAction
          action={passerAbandonEnInstructionAction}
          label="Instruire"
          confirmation={{
            title: "Passer l'abandon en instruction",
            description: 'Êtes-vous sûr de vouloir passer cet abandon en instruction ?',
          }}
          formValues={{ identifiantProjet }}
        />
      )}
      {actions.includes('reprendre-instruction') && (
        <ConfirmationAction
          action={passerAbandonEnInstructionAction}
          label="Reprendre l'instruction"
          buttonProps={{ priority: 'secondary' }}
          confirmation={{
            title: "Reprendre l'instruction de l'abandon",
            description: "Êtes-vous sûr de vouloir reprendre l'instruction de l'abandon ?",
          }}
          formValues={{ identifiantProjet }}
        />
      )}

      {actions.includes('accorder-avec-recandidature') && (
        <AccorderAbandonAvecRecandidatureForm
          identifiantProjet={identifiantProjet}
          dateDemande={dateDemande}
        />
      )}
      {actions.includes('accorder-sans-recandidature') && (
        <AccorderAbandonSansRecandidatureForm
          identifiantProjet={identifiantProjet}
          estPPA={estPPA}
          ppaSignaléLorsDeLaDemande={ppaSignaléLorsDeLaDemande}
          ppaSignaléLorsDeLaDemandeEtToujoursActif={ppaSignaléLorsDeLaDemandeEtToujoursActif}
          afficherChampMainlevéeGarantiesFinancières={afficherChampMainlevéeGarantiesFinancières}
          afficherNoticeAttestationGarantiesFinancièresÀConstituer={
            afficherNoticeAttestationGarantiesFinancièresÀConstituer
          }
        />
      )}
      {actions.includes('rejeter') && (
        <RejeterAbandonForm
          identifiantProjet={identifiantProjet}
          ppaSignaléLorsDeLaDemandeEtToujoursActif={ppaSignaléLorsDeLaDemandeEtToujoursActif}
        />
      )}
      {actions.includes('confirmer') && (
        <ConfirmationAction
          action={confirmerAbandonAction}
          label="Confirmer"
          buttonProps={{ priority: 'secondary' }}
          confirmation={{
            title: "Confirmer l'abandon",
            description: 'Êtes-vous sûr de vouloir confirmer cet abandon ?',
          }}
          formValues={{ identifiantProjet }}
        />
      )}
      {actions.includes('transmettre-preuve-recandidature') && (
        <TransmettrePreuveRecandidatureForm
          identifiantProjet={identifiantProjet}
          projetsÀSélectionner={projetsÀSélectionner}
        />
      )}
      {actions.includes('annuler') && (
        <ConfirmationAction
          action={annulerAbandonAction}
          label="Annuler"
          buttonProps={{ priority: 'secondary' }}
          confirmation={{
            title: "Annuler l'abandon",
            description: (
              <>
                <p className="mt-3">Êtes-vous sûr de vouloir annuler cet abandon ?</p>
                {ppaSignaléLorsDeLaDemandeEtToujoursActif && <AlerteAnnulationPPA />}
              </>
            ),
          }}
          formValues={{ identifiantProjet }}
        />
      )}
      {actions.includes('archiver') && (
        <ConfirmationAction
          action={archiverAbandonAction}
          label="Archiver"
          buttonProps={{ priority: 'secondary' }}
          confirmation={{
            title: 'Archiver la demande',
            description: (
              <div className="flex flex-col gap-2">
                <Notice
                  description={
                    <>
                      L'archivage rend cette demande inactive. Aucune notification ne sera envoyée.
                    </>
                  }
                  title=""
                />
                <span>Êtes-vous sûr de vouloir archiver cette demande ?</span>
              </div>
            ),
          }}
          formValues={{ identifiantProjet, demandéLe: dateDemande }}
        />
      )}
      {actions.includes('désarchiver') && (
        <ConfirmationAction
          action={désarchiverAbandonAction}
          label="Désarchiver"
          buttonProps={{ priority: 'secondary' }}
          confirmation={{
            title: 'Désarchiver la demande',
            description: 'Êtes-vous sûr de vouloir désarchiver cette demande ?',
          }}
          formValues={{ identifiantProjet, demandéLe: dateDemande }}
        />
      )}
    </ActionsList>
  );
};

type MapToInformationsComponentsProps = {
  informations: Array<AvailableInformation>;
  identifiantProjet: string;
};

const mapToInformationsComponents = ({
  informations,
  identifiantProjet,
}: MapToInformationsComponentsProps) =>
  informations.length ? (
    <div className="flex flex-col gap-4">
      <Heading2>Informations</Heading2>
      {informations.includes('demande-abandon-pour-recandidature') && (
        <Notice
          severity="warning"
          title=""
          description={
            <div>
              <div className="font-semibold mb-2">Demande d'abandon pour recandidature</div>
              Le porteur s'engage sur l'honneur à ne pas avoir débuté ses travaux au sens du cahier
              des charges de l'AO associé et à abandonner son statut de lauréat au profit d'une
              recandidature réalisée au plus tard le 31/12/2024. <br />
              Il s'engage sur l'honneur à ce que cette recandidature respecte les conditions
              suivantes :
              <ul className="mb-0 list-disc indent-8 list-inside">
                <li>
                  Que le dossier soit complet et respecte les conditions d'éligibilité du cahier des
                  charges concerné
                </li>
                <li>Le même lieu d'implantation que le projet abandonné</li>
                <li>
                  La même autorisation préfectorale (numéro ICPE identifique) que le projet
                  abandonné, nonobstant des "porter à connaissance" ultérieurs
                </li>
                <li>
                  Le tarif proposé ne doit pas être supérieur au prix plafond de la période dont le
                  projet était initialement lauréat, indexé jusqu’à septembre 2023 selon la formule
                  d’indexation du prix de référence indiquée dans le cahier des charges concerné par
                  la recandidature.
                </li>
              </ul>
            </div>
          }
        />
      )}
      {informations.includes('demande-de-mainlevée') && (
        <InfoBoxMainlevéeSiAbandonAccordé identifiantProjet={identifiantProjet} />
      )}
    </div>
  ) : null;
