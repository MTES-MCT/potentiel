import Button from '@codegouvfr/react-dsfr/Button';
import type { FC } from 'react';

import { Routes } from '@potentiel-applications/routes';
import { DateTime } from '@potentiel-domain/common';
import type { PlainType } from '@potentiel-domain/core';
import {
  Candidature,
  Document,
  DocumentProjet,
  IdentifiantProjet,
  Lauréat,
} from '@potentiel-domain/projet';

import { getActionnariatTypeLabel, getTechnologieTypeLabel } from '@/app/_helpers';
import { getNatureDeLExploitationTypeLabel } from '@/app/_helpers/getNatureDeLExploitationTypeLabel';
import { getGarantiesFinancièresDateLabel } from '@/app/laureats/[identifiant]/(details)/garanties-financieres/_helpers/getGarantiesFinancièresDateLabel';
import { getGarantiesFinancièresTypeLabel } from '@/app/laureats/[identifiant]/(details)/garanties-financieres/_helpers/getGarantiesFinancièresTypeLabel';
import { FormattedDate } from '@/components/atoms/FormattedDate';
import { FormattedSIREN, FormattedSIRET } from '@/components/atoms/FormattedNuméroIdentification';
import { DownloadDocument } from '@/components/atoms/form/document';
import { Heading1, Heading2 } from '@/components/atoms/headings';
import { Link } from '@/components/atoms/LinkNoPrefetch';
import { ActionsList } from '@/components/templates/ActionsList.template';
import { ColumnPageTemplate } from '@/components/templates/ColumnPage.template';
import { ListeFournisseurs } from '../../laureats/[identifiant]/fournisseur/changement/ListeFournisseurs';

type AvailableActions = Record<
  'corriger' | 'modifierLauréat' | 'prévisualiserAttestation' | 'téléchargerAttestation',
  boolean
>;

export type DétailsCandidaturePageProps = {
  candidature: PlainType<Candidature.ConsulterCandidatureReadModel>;
  actions: AvailableActions;
};

export const DétailsCandidaturePage: FC<DétailsCandidaturePageProps> = ({
  candidature: {
    identifiantProjet: { appelOffre, famille, numéroCRE, période },
    dépôt,
    instruction,
    notification,
    attestationConstitutionGarantiesFinancières,
  },
  actions,
}) => {
  const identifiantProjet = IdentifiantProjet.bind({ appelOffre, famille, numéroCRE, période });
  const garantiesFinancières = dépôt.garantiesFinancières
    ? Lauréat.GarantiesFinancières.GarantiesFinancières.bind(dépôt.garantiesFinancières)
    : undefined;
  const dépôtVT = Candidature.Dépôt.bind(dépôt);
  const estUneCandidatureLauréate = instruction.statut.statut === 'classé';
  return (
    <ColumnPageTemplate
      heading={<Heading1>Détails de la candidature</Heading1>}
      leftColumn={
        <>
          <FieldGroup name="Informations générales">
            <Field name="Site de production">
              <span>{dépôt.localité.adresse1}</span>
              {dépôt.localité.adresse2 && <span>{dépôt.localité.adresse2}</span>}
              <span>
                {dépôt.localité.codePostal} {dépôt.localité.commune}
              </span>
              <span>
                {dépôt.localité.département}, {dépôt.localité.région}
              </span>
            </Field>
            <fieldset>
              <div className="flex gap-1">
                <legend className="font-bold">Coordonnées géodésiques</legend>
                {dépôtVT.coordonnées && (
                  <Link
                    href={`https://www.openstreetmap.org/?mlat=${dépôtVT.coordonnées.latitude}&mlon=${dépôtVT.coordonnées.longitude}`}
                    aria-label="Ouvrir la carte dans un nouvel onglet"
                    title="Ouvrir la carte"
                    target="_blank"
                    className="no-underline bg-none "
                    rel="noopener noreferrer"
                  />
                )}
              </div>
              <div className="flex flex-col">
                {dépôtVT.coordonnées?.formatter() ?? 'Non renseignées'}
              </div>
            </fieldset>

            <Field name="Société mère">
              <span>{dépôt.sociétéMère || 'Non renseignée'}</span>
            </Field>
            {dépôt.autorisation !== undefined && (
              <Field name="Autorisation">
                <span>Numéro : {dépôt.autorisation.numéro}</span>
                <span>
                  Date d'obtention :{' '}
                  {
                    <FormattedDate
                      date={DateTime.convertirEnValueType(dépôt.autorisation.date.date).formatter()}
                    />
                  }
                </span>
              </Field>
            )}
            {dépôt.installateur !== undefined && (
              <Field name="Installateur">
                <span>{dépôt.installateur || 'Non renseigné'}</span>
              </Field>
            )}
            {dépôt.natureDeLExploitation && (
              <Field name="Nature de l'exploitation">
                <span>
                  {getNatureDeLExploitationTypeLabel(
                    dépôt.natureDeLExploitation.typeNatureDeLExploitation.type,
                  )}
                </span>
                {dépôt.natureDeLExploitation.tauxPrévisionnelACI !== undefined ? (
                  <span>
                    Taux d'autoconsommation individuelle prévisionnel :{' '}
                    {dépôt.natureDeLExploitation.tauxPrévisionnelACI} %
                  </span>
                ) : null}
                {dépôt.natureDeLExploitation.tauxPrévisionnelACC !== undefined ? (
                  <span>
                    Taux d'autoconsommation collective prévisionnel :{' '}
                    {dépôt.natureDeLExploitation.tauxPrévisionnelACC} %
                  </span>
                ) : null}
              </Field>
            )}
            {dépôt.dispositifDeStockage !== undefined && (
              <Field name="Dispositif de stockage">
                <span>
                  {dépôt.dispositifDeStockage.installationAvecDispositifDeStockage
                    ? 'Installation couplée à un dispositif de stockage'
                    : 'Installation sans dispositif de stockage'}
                </span>
                {dépôt.dispositifDeStockage.puissanceDuDispositifDeStockageEnKW !== undefined ? (
                  <span>
                    Puissance du dispositif de stockage :{' '}
                    {dépôt.dispositifDeStockage.puissanceDuDispositifDeStockageEnKW} KW
                  </span>
                ) : null}
                {dépôt.dispositifDeStockage.capacitéDuDispositifDeStockageEnKWh !== undefined ? (
                  <span>
                    Capacité du dispositif de stockage :{' '}
                    {dépôt.dispositifDeStockage.capacitéDuDispositifDeStockageEnKWh} KW
                  </span>
                ) : null}
              </Field>
            )}
            <Field name="Performances">
              <span>Puissance installée : {dépôt.puissance} MW</span>
              <span>Prix de référence : {dépôt.prixReference} €/MWh</span>
              {dépôt.puissanceDeSite && <span>Puissance de site : {dépôt.puissanceDeSite} MW</span>}
            </Field>
            {garantiesFinancières && (
              <Field name="Garanties Financières">
                <span>
                  Type : {getGarantiesFinancièresTypeLabel(garantiesFinancières.type.type)}
                </span>
                {garantiesFinancières.estAvecDateÉchéance() && (
                  <span>
                    Date d'échéance :{' '}
                    <FormattedDate date={garantiesFinancières.dateÉchéance.formatter()} />
                  </span>
                )}
                {garantiesFinancières.estConstitué() && (
                  <span>
                    {getGarantiesFinancièresDateLabel(garantiesFinancières.type.type)} :{' '}
                    <FormattedDate date={garantiesFinancières.constitution.date.formatter()} />
                  </span>
                )}
                {attestationConstitutionGarantiesFinancières && (
                  <DownloadDocument
                    format="pdf"
                    label={
                      garantiesFinancières.estExemption()
                        ? 'Délibération approuvant le projet objet de l’offre'
                        : 'Attestation de constitution des garanties financières'
                    }
                    url={Routes.Document.télécharger(
                      DocumentProjet.bind(attestationConstitutionGarantiesFinancières).formatter(),
                    )}
                  />
                )}
              </Field>
            )}
            {dépôt.technologie && (
              <Field name="Technologie">
                <span>{getTechnologieTypeLabel(dépôt.technologie.type)}</span>
              </Field>
            )}
            {dépôt.coefficientKChoisi !== undefined && (
              <Field name="Coefficient K">
                <span>{dépôt.coefficientKChoisi ? 'Oui' : 'Non'}</span>
              </Field>
            )}
            {dépôt.actionnariat && (
              <Field name="Actionnariat">
                <span>{getActionnariatTypeLabel(dépôt.actionnariat.type)}</span>
              </Field>
            )}
            {/* Cette partie sera sûrement supprimée après la migration de projet */}
            <Field name="Désignation">
              {notification ? (
                <>
                  <span>
                    Candidature notifiée le :{' '}
                    <FormattedDate date={DateTime.bind(notification.notifiéeLe).formatter()} />
                  </span>
                  {notification.attestation && (
                    <span>
                      Attestation{' '}
                      {DateTime.bind(notification.notifiéeLe).estAntérieurÀ(
                        DateTime.convertirEnValueType(notification.attestation.dateCréation),
                      )
                        ? 'régénérée'
                        : 'générée'}{' '}
                      le :{' '}
                      <FormattedDate
                        date={DateTime.convertirEnValueType(
                          notification.attestation.dateCréation,
                        ).formatter()}
                      />
                    </span>
                  )}
                </>
              ) : (
                <span>La candidature n'a pas encore été notifiée</span>
              )}
            </Field>
            {instruction.motifÉlimination && (
              <Field name="Motif d'élimination">{instruction.motifÉlimination}</Field>
            )}
            {instruction.volumeRéservé !== undefined && (
              <Field name="Volume réservé">
                {instruction.volumeRéservé
                  ? 'Le projet fait partie du volume réservé de la période'
                  : 'Le projet ne fait pas partie du volume réservé de la période'}
              </Field>
            )}
          </FieldGroup>
          <FieldGroup name="Contact">
            <Field name="Nom du producteur">{dépôt.nomCandidat}</Field>
            <Field name="Numéro d'identification">
              <span>
                Numéro SIRET : <FormattedSIRET value={dépôt.numéroIdentification?.siret} />
              </span>
              <span>
                Numéro SIREN : <FormattedSIREN value={dépôt.numéroIdentification?.siren} />
              </span>
            </Field>
            <Field name="Nom du représentant légal">{dépôt.nomReprésentantLégal}</Field>
            <Field name="Adresse email à la candidature">
              <span>
                <a href={`mailto:${dépôt.emailContact.email}`}>{dépôt.emailContact.email}</a>
              </span>
            </Field>
          </FieldGroup>
          <FieldGroup name="Matériel et Technologie">
            <Field name="Evaluation carbone simplifiée">
              {dépôt.evaluationCarboneSimplifiée} kg eq CO2/kWc
            </Field>
            <Field name="Fournisseurs">
              <ListeFournisseurs
                fournisseurs={
                  dépôt.fournisseurs.map((fournisseur) =>
                    Lauréat.Fournisseur.Fournisseur.convertirEnValueType({
                      typeFournisseur: fournisseur.typeFournisseur.typeFournisseur,
                      nomDuFabricant: fournisseur.nomDuFabricant,
                      lieuDeFabrication: fournisseur.lieuDeFabrication,
                    }),
                  ) ?? []
                }
              />
            </Field>
          </FieldGroup>
          {dépôt.raccordements && (
            <FieldGroup name="Raccordement">
              {dépôt.raccordements.map((raccordement) => (
                <Field
                  key={raccordement.référence.référence}
                  name={`Dossier ${raccordement.référence.référence}`}
                >
                  <p>
                    qualifié le <FormattedDate date={raccordement.dateQualification.date} />
                  </p>
                </Field>
              ))}
            </FieldGroup>
          )}
        </>
      }
      rightColumn={mapToActionComponents({
        actions,
        identifiantProjet,
        attestation: notification?.attestation
          ? Document.DocumentProjet.bind(notification.attestation).formatter()
          : undefined,
        estUneCandidatureLauréate,
      })}
      classes={{
        left: 'flex flex-col gap-8',
        right: 'flex flex-col md:items-center gap-4',
      }}
    />
  );
};

type MapToActionsComponentsProps = {
  identifiantProjet: IdentifiantProjet.ValueType;
  actions: AvailableActions;
  attestation?: string;
  estUneCandidatureLauréate: boolean;
};

const mapToActionComponents = ({
  identifiantProjet,
  actions,
  attestation,
  estUneCandidatureLauréate,
}: MapToActionsComponentsProps) => (
  <ActionsList actionsListLength={Object.keys(actions).length}>
    {actions.corriger && (
      <Button
        linkProps={{
          href: Routes.Candidature.corriger(identifiantProjet.formatter()),
        }}
      >
        Corriger
      </Button>
    )}
    {actions.modifierLauréat && (
      <Button
        linkProps={{
          href: Routes.Lauréat.modifier(identifiantProjet.formatter()),
        }}
      >
        Corriger
      </Button>
    )}
    {actions.téléchargerAttestation && attestation && (
      <Button
        linkProps={{
          href: Routes.Document.télécharger(attestation),
          target: '_blank',
        }}
        title={`Afficher ${estUneCandidatureLauréate ? "l'attestation de désignation" : "l'avis de rejet"} dans un nouvel onglet`}
        aria-label={`Afficher ${estUneCandidatureLauréate ? "l'attestation de désignation" : "l'avis de rejet"} dans un nouvel onglet`}
        priority="secondary"
      >
        {estUneCandidatureLauréate ? 'Attestation' : 'Avis de rejet'}
      </Button>
    )}
    {actions.prévisualiserAttestation && (
      <Button
        linkProps={{
          href: Routes.Candidature.prévisualiserAttestation(
            IdentifiantProjet.bind(identifiantProjet).formatter(),
          ),
          target: '_blank',
        }}
        title={`Prévisualiser ${estUneCandidatureLauréate ? "l'attestation de désignation" : "l'avis de rejet"} dans un nouvel onglet`}
        aria-label={`Prévisualiser ${estUneCandidatureLauréate ? "l'attestation de désignation" : "l'avis de rejet"} dans un nouvel onglet`}
        priority="secondary"
      >
        Prévisualiser {estUneCandidatureLauréate ? "l'attestation" : "l'avis de rejet"}
      </Button>
    )}
  </ActionsList>
);

type FieldProps = { name: string; children: React.ReactNode };
const Field: React.FC<FieldProps> = ({ name, children }) => (
  <fieldset>
    <legend className="font-bold">{name}</legend>
    <div className="flex flex-col">{children}</div>
  </fieldset>
);

type FieldGroupProps = { name: string; children: React.ReactNode };
const FieldGroup: React.FC<FieldGroupProps> = ({ name, children }) => (
  <div>
    <Heading2 className="mb-4">{name}</Heading2>
    <div className="flex flex-col gap-4">{children}</div>
  </div>
);
