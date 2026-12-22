'use client';

import Notice from '@codegouvfr/react-dsfr/Notice';
import Tooltip from '@codegouvfr/react-dsfr/Tooltip';
import type React from 'react';
import { useState } from 'react';

import type { PlainType } from '@potentiel-domain/core';
import { CahierDesCharges, Candidature, type Lauréat } from '@potentiel-domain/projet';

import { getActionnariatTypeLabel, getTechnologieTypeLabel } from '@/app/_helpers';
import { getTypeAutorisationLabel } from '@/app/candidatures/_helpers';
import { Form } from '@/components/atoms/form/Form';
import { FormAlertError } from '@/components/atoms/form/FormAlertError';
import { FormRow } from '@/components/atoms/form/FormRow';
import { Icon } from '@/components/atoms/Icon';
import type {
  ModifierCandidatureNotifiéeFormEntries,
  ModifierLauréatEtCandidatureNotifiéeFormEntries,
  ModifierLauréatKeys,
  ModifierLauréatValueFormEntries,
} from '@/utils/candidature';
import type { ValidationErrors } from '@/utils/formAction';
import { AttestationField } from './components/fields/AttestationField';
import { DateDAutorisationField } from './components/fields/DateDAutorisation';
import { CandidatureField } from './components/fields/generic/CandidatureField';
import { CandidatureSelectField } from './components/fields/generic/CandidatureSelectField';
import { ProjectField } from './components/fields/generic/ProjectField';
import { LocalitéField } from './components/fields/LocalitéField';
import { modifierLauréatAction } from './modifierLauréat.action';

type ModifierLauréatFormEntries = {
  [K in ModifierLauréatKeys]: {
    currentValue: ModifierLauréatValueFormEntries[K];
    estEnCoursDeModification: boolean;
  };
};

export type ModifierLauréatFormProps = {
  candidature: ModifierCandidatureNotifiéeFormEntries;
  lauréat: ModifierLauréatFormEntries & {
    statut: PlainType<Lauréat.StatutLauréat.ValueType>;
  };
  projet: {
    identifiantProjet: string;
    nomProjet: string;
    unitéPuissance: string;
  };
  cahierDesCharges: PlainType<CahierDesCharges.ValueType>;
  nePeutPasRégénérerAttestation?: { text: string };
};
export type FieldValidationErrors =
  ValidationErrors<ModifierLauréatEtCandidatureNotifiéeFormEntries>;

export const ModifierLauréatForm: React.FC<ModifierLauréatFormProps> = ({
  candidature,
  lauréat,
  projet,
  cahierDesCharges,
  nePeutPasRégénérerAttestation,
}) => {
  const [validationErrors, setValidationErrors] = useState<FieldValidationErrors>({});
  const cdcActuel = CahierDesCharges.bind(cahierDesCharges);

  return (
    <>
      {validationErrors['identifiantProjet'] && (
        <FormAlertError description={validationErrors['identifiantProjet']} title="" />
      )}
      <Form
        omitMandatoryFieldsLegend
        action={modifierLauréatAction}
        onValidationError={setValidationErrors}
        pendingModal={{
          id: 'form-modifier-lauréat',
          title: 'Modifier le projet lauréat',
          children: 'Modification du projet lauréat en cours...',
        }}
        actionButtons={{
          submitLabel: 'Modifier',
          secondaryAction: {
            type: 'back',
          },
        }}
      >
        {nePeutPasRégénérerAttestation && (
          <Notice
            severity="info"
            title=""
            description={<span>{nePeutPasRégénérerAttestation.text}</span>}
          />
        )}
        <div className="flex flex-col gap-4">
          <FormRow>
            <div className="flex-1 text-lg font-bold">Champs à modifier</div>
            <div className="flex-[2] text-center text-lg font-bold">Valeur à la candidature</div>
            <div className="flex-[2] text-center text-lg font-bold">Valeur actuelle (lauréat)</div>
          </FormRow>
          <input type={'hidden'} value={projet.identifiantProjet} name="identifiantProjet" />
          <FormRow>
            <ProjectField
              candidature={candidature.nomProjet}
              lauréat={lauréat.nomProjet.currentValue}
              estEnCoursDeModification={lauréat.nomProjet.estEnCoursDeModification}
              label="Nom du projet"
              name="nomProjet"
              validationErrors={validationErrors}
              required
            />
          </FormRow>
          <FormRow>
            <ProjectField
              candidature={candidature.nomCandidat}
              lauréat={lauréat.nomCandidat.currentValue}
              label="Nom du producteur"
              name="nomCandidat"
              validationErrors={validationErrors}
              required
            />
          </FormRow>
          <FormRow>
            <CandidatureField
              candidature={candidature.emailContact}
              label={
                <>
                  Email de contact{' '}
                  <Tooltip
                    kind="hover"
                    title="La modification de l'email entraînera la mise à jour des comptes ayant accès au projet"
                  >
                    <Icon id="ri-information-line" />
                  </Tooltip>
                </>
              }
              name="emailContact"
              validationErrors={validationErrors}
              required
            />
          </FormRow>
          <FormRow>
            <ProjectField
              candidature={candidature.nomReprésentantLégal}
              lauréat={lauréat.nomReprésentantLégal.currentValue}
              estEnCoursDeModification={lauréat.nomReprésentantLégal.estEnCoursDeModification}
              label="Nom du représentant légal"
              name="nomReprésentantLégal"
              validationErrors={validationErrors}
              required
            />
          </FormRow>
          <FormRow>
            <CandidatureSelectField
              candidature={candidature.actionnariat ?? ''}
              label="Type d'actionnariat"
              name="actionnariat"
              options={[
                { label: 'Aucun', value: '' },
                ...cdcActuel.getTypesActionnariat().map((type) => ({
                  label: getActionnariatTypeLabel(type),
                  value: type,
                })),
              ]}
              validationErrors={validationErrors}
              required
            />
          </FormRow>
          <FormRow>
            <ProjectField
              candidature={candidature.sociétéMère}
              lauréat={lauréat.sociétéMère.currentValue}
              estEnCoursDeModification={lauréat.sociétéMère.estEnCoursDeModification}
              label="Actionnaire(s)"
              name="sociétéMère"
              validationErrors={validationErrors}
              required={candidature.sociétéMère !== ''}
            />
          </FormRow>
          <LocalitéField
            candidature={candidature}
            lauréat={lauréat}
            validationErrors={validationErrors}
          />
          <FormRow>
            <CandidatureSelectField
              candidature={candidature.technologie}
              label="Technologie"
              name="technologie"
              options={Candidature.TypeTechnologie.types.map((type) => ({
                value: type,
                label: getTechnologieTypeLabel(type),
              }))}
              validationErrors={validationErrors}
              required
            />
          </FormRow>
          <FormRow>
            <CandidatureField
              candidature={candidature.prixReference}
              label="Prix de référence"
              name="prixReference"
              validationErrors={validationErrors}
              required
            />
          </FormRow>
          <FormRow>
            <ProjectField
              candidature={candidature.puissance}
              lauréat={lauréat.puissance.currentValue}
              estEnCoursDeModification={lauréat.puissance.estEnCoursDeModification}
              label={`Puissance installée (en ${projet.unitéPuissance})`}
              name="puissance"
              validationErrors={validationErrors}
              nativeInputProps={{
                step: 0.1,
              }}
              required
            />
          </FormRow>
          {cdcActuel.estChampRequisOuOptionnel('puissanceALaPointe') && (
            <FormRow>
              <CandidatureSelectField
                candidature={candidature.puissanceALaPointe ? 'true' : 'false'}
                label="Puissance à la pointe"
                name="puissanceALaPointe"
                options={[
                  { label: 'Oui', value: 'true' },
                  { label: 'Non', value: 'false' },
                ]}
                validationErrors={validationErrors}
                required={cdcActuel.estChampRequis('puissanceALaPointe')}
              />
            </FormRow>
          )}

          {cdcActuel.estChampRequisOuOptionnel('puissanceDeSite') && (
            <FormRow>
              <ProjectField
                candidature={candidature.puissanceDeSite ?? 0}
                label={`Puissance de site (en ${projet.unitéPuissance})`}
                name="puissanceDeSite"
                lauréat={lauréat.puissanceDeSite.currentValue}
                validationErrors={validationErrors}
                required={cdcActuel.estChampRequis('puissanceDeSite')}
              />
            </FormRow>
          )}
          {cdcActuel.estChampRequisOuOptionnel('autorisation') && (
            <>
              <FormRow>
                <CandidatureField
                  candidature={candidature.numéroDAutorisation ?? ''}
                  label="Numéro d'autorisation"
                  name="numéroDAutorisation"
                  validationErrors={validationErrors}
                  required={cdcActuel.estChampRequis('autorisation')}
                />
              </FormRow>
              <FormRow>
                <DateDAutorisationField
                  value={candidature.dateDAutorisation ?? ''}
                  validationErrors={validationErrors}
                />
              </FormRow>
              <FormRow>
                <CandidatureSelectField
                  candidature={candidature.typeDAutorisation ?? ''}
                  label="Type d'autorisation"
                  name="typeDAutorisation"
                  options={Candidature.TypeAutorisation.types.map((type) => ({
                    label: getTypeAutorisationLabel(type),
                    value: type,
                  }))}
                  validationErrors={validationErrors}
                  required={cdcActuel.estChampRequis('autorisation')}
                />
              </FormRow>
            </>
          )}

          {cdcActuel.estChampRequisOuOptionnel('coefficientKChoisi') && (
            <FormRow>
              <CandidatureSelectField
                candidature={candidature.coefficientKChoisi ? 'true' : 'false'}
                label="Choix du coefficient K"
                name="coefficientKChoisi"
                options={[
                  { label: 'Oui', value: 'true' },
                  { label: 'Non', value: 'false' },
                ]}
                validationErrors={validationErrors}
                required={cdcActuel.estChampRequis('coefficientKChoisi')}
              />
            </FormRow>
          )}

          <FormRow>
            <ProjectField
              candidature={candidature.evaluationCarboneSimplifiée}
              lauréat={lauréat.evaluationCarboneSimplifiée.currentValue}
              label="Evaluation carbone"
              name="evaluationCarboneSimplifiée"
              validationErrors={validationErrors}
              estEnCoursDeModification={
                lauréat.evaluationCarboneSimplifiée.estEnCoursDeModification
              }
              required
            />
          </FormRow>
          {candidature.noteTotale && (
            <FormRow>
              <CandidatureField
                candidature={candidature.noteTotale}
                label="Note"
                name="noteTotale"
                validationErrors={validationErrors}
                required
              />
            </FormRow>
          )}
          {cdcActuel.période.volumeRéservé && (
            <FormRow>
              <CandidatureSelectField
                candidature={candidature.volumeRéservé ? 'true' : 'false'}
                label="Volume réservé"
                name="volumeRéservé"
                options={[
                  { label: 'Oui', value: 'true' },
                  { label: 'Non', value: 'false' },
                ]}
                validationErrors={validationErrors}
                required
              />
            </FormRow>
          )}
          <FormRow>
            {nePeutPasRégénérerAttestation ? (
              <input type="hidden" name="doitRegenererAttestation" value="false" />
            ) : (
              <AttestationField validationErrors={validationErrors} />
            )}
          </FormRow>
        </div>
      </Form>
    </>
  );
};
