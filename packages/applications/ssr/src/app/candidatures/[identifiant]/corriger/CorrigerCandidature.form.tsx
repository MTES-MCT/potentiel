'use client';

import Checkbox from '@codegouvfr/react-dsfr/Checkbox';
import Input from '@codegouvfr/react-dsfr/Input';
import RadioButtons from '@codegouvfr/react-dsfr/RadioButtons';
import Select from '@codegouvfr/react-dsfr/SelectNext';
import type React from 'react';
import { useState } from 'react';

import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { DateTime } from '@potentiel-domain/common';
import { Candidature } from '@potentiel-domain/projet';

import { getActionnariatTypeLabel, getTechnologieTypeLabel } from '@/app/_helpers';
import { getGarantiesFinancièresDateLabel } from '@/app/laureats/[identifiant]/(details)/garanties-financieres/_helpers/getGarantiesFinancièresDateLabel';
import { getGarantiesFinancièresTypeLabel } from '@/app/laureats/[identifiant]/(details)/garanties-financieres/_helpers/getGarantiesFinancièresTypeLabel';
import { CoordonnéesInput } from '@/components/atoms/form/CoordonnéesInput';
import { Form } from '@/components/atoms/form/Form';
import { InputDate } from '@/components/atoms/form/InputDate';
import { CommunePicker } from '@/components/molecules/CommunePicker';
import type { ValidationErrors } from '@/utils/formAction';
import { getTypeAutorisationLabel } from '../../_helpers';
import {
  type CorrigerCandidatureFormEntries,
  corrigerCandidatureAction,
} from './corrigerCandidature.action';

export type CorrigerCandidatureFormProps = {
  candidature: CorrigerCandidatureFormEntries;
  estNotifiée: boolean;
  aUneAttestation: boolean;
  unitéPuissance: string;
  champsSupplémentaires: AppelOffre.ChampsSupplémentairesCandidature;
  typesGarantiesFinancièresDisponibles: Candidature.TypeGarantiesFinancières.RawType[];
  typesActionnariatDisponibles: Candidature.TypeActionnariat.RawType[];
  volumeRéservéDisponible: boolean;
};

export const CorrigerCandidatureForm: React.FC<CorrigerCandidatureFormProps> = ({
  candidature,
  typesGarantiesFinancièresDisponibles,
  typesActionnariatDisponibles,
  estNotifiée,
  aUneAttestation,
  unitéPuissance,
  champsSupplémentaires,
  volumeRéservéDisponible,
}) => {
  const [validationErrors, setValidationErrors] = useState<
    ValidationErrors<keyof CorrigerCandidatureFormEntries>
  >({});

  const [estÉliminé, setEstÉliminé] = useState(candidature.statut === 'éliminé');
  const [typeGf, setTypeGf] = useState(candidature.typeGarantiesFinancières);

  const [commune, setCommune] = useState({
    commune: candidature.commune,
    codePostal: candidature.codePostal,
    département: candidature.département,
    région: candidature.région,
  });

  return (
    <Form
      action={corrigerCandidatureAction}
      heading="Corriger la candidature"
      pendingModal={{
        id: 'form-corriger-candidatures',
        title: 'Corriger la candidature',
        children: 'Correction de la candidature en cours...',
      }}
      onValidationError={setValidationErrors}
      actionButtons={{
        submitLabel: 'Corriger',
        secondaryAction: {
          type: 'back',
        },
      }}
    >
      <input name="identifiantProjet" type="hidden" value={candidature.identifiantProjet} />
      <Select
        state={validationErrors['statut'] ? 'error' : 'default'}
        stateRelatedMessage={validationErrors['statut']}
        label="Statut"
        options={[
          {
            label: 'Classé',
            value: Candidature.StatutCandidature.classé.statut,
          },
          {
            label: 'Éliminé',
            value: Candidature.StatutCandidature.éliminé.statut,
          },
        ]}
        nativeSelectProps={{
          name: 'statut',
          defaultValue: candidature.statut,
          required: true,
          'aria-required': true,
          onChange: (e) =>
            setEstÉliminé(e.target.value === Candidature.StatutCandidature.éliminé.statut),
        }}
        disabled={estNotifiée}
      />
      {volumeRéservéDisponible && (
        <Select
          state={validationErrors['volumeRéservé'] ? 'error' : 'default'}
          stateRelatedMessage={validationErrors['volumeRéservé']}
          id="volumeRéservé"
          label={'Volume réservé'}
          nativeSelectProps={{
            name: 'volumeRéservé',
            defaultValue: candidature.volumeRéservé ? 'true' : 'false',
            required: volumeRéservéDisponible,
            'aria-required': true,
          }}
          options={[
            { label: 'oui', value: 'true' },
            { label: 'non', value: 'false' },
          ]}
        />
      )}
      {estÉliminé && (
        <Input
          textArea
          state={validationErrors['motifElimination'] ? 'error' : 'default'}
          stateRelatedMessage={validationErrors['motifElimination']}
          label="Motif élimination"
          nativeTextAreaProps={{
            name: 'motifElimination',
            defaultValue: candidature.motifElimination,
            required: true,
            'aria-required': true,
          }}
        />
      )}
      <Input
        state={validationErrors['nomProjet'] ? 'error' : 'default'}
        stateRelatedMessage={validationErrors['nomProjet']}
        label="Nom du projet"
        nativeInputProps={{
          name: 'nomProjet',
          defaultValue: candidature.nomProjet,
          required: true,
          'aria-required': true,
        }}
      />
      <Input
        state={validationErrors['nomCandidat'] ? 'error' : 'default'}
        stateRelatedMessage={validationErrors['nomCandidat']}
        label="Nom du producteur"
        nativeInputProps={{
          name: 'nomCandidat',
          defaultValue: candidature.nomCandidat,
          required: true,
          'aria-required': true,
        }}
      />
      <Input
        state={validationErrors['siret'] ? 'error' : 'default'}
        stateRelatedMessage={validationErrors['siret']}
        label="Numéro SIRET (optionnel)"
        hintText="Constitué de 14 chiffres"
        nativeInputProps={{
          name: 'siret',
          defaultValue: candidature.siret,
          required: false,
          'aria-required': false,
        }}
      />
      <Input
        state={validationErrors['emailContact'] ? 'error' : 'default'}
        stateRelatedMessage={validationErrors['emailContact']}
        label="Email"
        nativeInputProps={{
          name: 'emailContact',
          defaultValue: candidature.emailContact,
          required: true,
          'aria-required': true,
        }}
      />
      <Input
        state={validationErrors['nomReprésentantLégal'] ? 'error' : 'default'}
        stateRelatedMessage={validationErrors['nomReprésentantLégal']}
        label="Nom complet du représentant légal"
        nativeInputProps={{
          name: 'nomReprésentantLégal',
          defaultValue: candidature.nomReprésentantLégal,
          required: true,
          'aria-required': true,
        }}
      />
      <Select
        state={validationErrors['actionnariat'] ? 'error' : 'default'}
        stateRelatedMessage={validationErrors['actionnariat']}
        label="Type d'actionnariat (optionnel)"
        options={[
          { label: 'Aucun', value: '' },
          ...typesActionnariatDisponibles.map((type) => ({
            label: getActionnariatTypeLabel(type),
            value: type,
          })),
        ]}
        nativeSelectProps={{
          name: 'actionnariat',
          defaultValue: candidature.actionnariat,
        }}
      />
      <Input
        state={validationErrors['sociétéMère'] ? 'error' : 'default'}
        stateRelatedMessage={validationErrors['sociétéMère']}
        label="Société mère (optionnel)"
        nativeInputProps={{
          name: 'sociétéMère',
          defaultValue: candidature.sociétéMère,
        }}
      />
      <div className="flex flex-row gap-2 justify-between">
        <CommunePicker
          defaultValue={commune}
          label="Commune"
          nativeInputProps={{
            required: true,
            'aria-required': true,
          }}
          onSelected={(commune) => commune && setCommune(commune)}
          className="mb-6 flex-1"
        />
        <input type="hidden" value={commune.commune} name="commune" />
        {validationErrors['commune']}
        <input type="hidden" value={commune.département} name="département" />
        {validationErrors['département']}
        <input type="hidden" value={commune.région} name="région" />
        {validationErrors['région']}
        <Input
          state={validationErrors['codePostal'] ? 'error' : 'default'}
          stateRelatedMessage={validationErrors['codePostal']}
          label="Code Postal"
          nativeInputProps={{
            name: 'codePostal',
            value: commune.codePostal,
            onChange: (e) => setCommune((c) => ({ ...c, codePostal: e.target.value })),
            required: true,
            'aria-required': true,
            minLength: 5,
            maxLength: 5,
          }}
        />
      </div>
      <Input
        state={validationErrors['adresse1'] ? 'error' : 'default'}
        stateRelatedMessage={validationErrors['adresse1']}
        label="Adresse 1"
        nativeInputProps={{
          name: 'adresse1',
          defaultValue: candidature.adresse1,
          required: true,
          'aria-required': true,
        }}
      />
      <Input
        state={validationErrors['adresse2'] ? 'error' : 'default'}
        stateRelatedMessage={validationErrors['adresse2']}
        label="Adresse 2 (optionnel)"
        nativeInputProps={{
          name: 'adresse2',
          defaultValue: candidature.adresse2,
        }}
      />
      <CoordonnéesInput
        label="Coordonnées géodésiques (optionnel)"
        latitude={candidature.coordonnées?.latitude}
        longitude={candidature.coordonnées?.longitude}
        state={validationErrors['coordonnées'] ? 'error' : 'default'}
        stateRelatedMessage={validationErrors['coordonnées']}
      />

      <Select
        state={validationErrors['technologie'] ? 'error' : 'default'}
        stateRelatedMessage={validationErrors['technologie']}
        label="Technologie"
        nativeSelectProps={{
          name: 'technologie',
          defaultValue: candidature.technologie,
          required: true,
          'aria-required': true,
        }}
        options={Candidature.TypeTechnologie.types.map((type) => ({
          value: type,
          label: getTechnologieTypeLabel(type),
        }))}
      />
      <Input
        state={validationErrors['prixReference'] ? 'error' : 'default'}
        stateRelatedMessage={validationErrors['prixReference']}
        label="Prix de référence"
        nativeInputProps={{
          name: 'prixReference',
          defaultValue: candidature.prixReference,
          required: true,
          'aria-required': true,
          type: 'number',
          inputMode: 'decimal',
          pattern: '[0-9]+([.][0-9]+)?',
          step: 'any',
        }}
      />
      <Input
        state={validationErrors['puissance'] ? 'error' : 'default'}
        stateRelatedMessage={validationErrors['puissance']}
        label={`Puissance (en ${unitéPuissance})`}
        nativeInputProps={{
          name: 'puissance',
          defaultValue: candidature.puissance,
          required: true,
          'aria-required': true,
          type: 'number',
          inputMode: 'decimal',
          pattern: '[0-9]+([.][0-9]+)?',
          step: 'any',
        }}
      />
      {champsSupplémentaires.puissanceALaPointe && (
        <Checkbox
          state={validationErrors['puissanceALaPointe'] ? 'error' : 'default'}
          stateRelatedMessage={validationErrors['puissanceALaPointe']}
          id="puissanceALaPointe"
          options={[
            {
              label: 'Engagement de fourniture de puissance à la pointe',
              nativeInputProps: {
                name: 'puissanceALaPointe',
                value: 'true',
                defaultChecked: candidature.puissanceALaPointe,
              },
            },
          ]}
        />
      )}
      {champsSupplémentaires.puissanceDeSite && (
        <Input
          state={validationErrors['puissanceDeSite'] ? 'error' : 'default'}
          stateRelatedMessage={validationErrors['puissanceDeSite']}
          id="puissanceDeSite"
          label={'Puissance de site'}
          nativeInputProps={{
            name: 'puissanceDeSite',
            defaultValue: candidature.puissanceDeSite,
            required: champsSupplémentaires.puissanceDeSite.type === 'requis',
            'aria-required': champsSupplémentaires.puissanceDeSite.type === 'requis',
            type: 'number',
            inputMode: 'decimal',
            pattern: '[0-9]+([.][0-9]+)?',
            step: 'any',
          }}
        />
      )}
      <Input
        state={validationErrors['evaluationCarboneSimplifiée'] ? 'error' : 'default'}
        stateRelatedMessage={validationErrors['evaluationCarboneSimplifiée']}
        label="Évaluation carbone simplifiée"
        hintText="kg eq CO2/kWc"
        nativeInputProps={{
          name: 'evaluationCarboneSimplifiée',
          defaultValue: candidature.evaluationCarboneSimplifiée,
          required: true,
          'aria-required': true,
          type: 'number',
          inputMode: 'decimal',
          pattern: '[0-9]+([.][0-9]+)?',
          step: 'any',
        }}
      />
      <Input
        state={validationErrors['noteTotale'] ? 'error' : 'default'}
        stateRelatedMessage={validationErrors['noteTotale']}
        label="Note"
        nativeInputProps={{
          name: 'noteTotale',
          defaultValue: candidature.noteTotale,
          required: !!candidature.noteTotale,
          'aria-required': !!candidature.noteTotale,
          type: 'number',
          inputMode: 'decimal',
          pattern: '[0-9]+([.][0-9]+)?',
          step: 'any',
        }}
      />
      {!estNotifiée && !estÉliminé ? (
        <>
          <Select
            state={validationErrors['typeGarantiesFinancières'] ? 'error' : 'default'}
            stateRelatedMessage={validationErrors['typeGarantiesFinancières']}
            label="Type de Garanties Financières"
            options={typesGarantiesFinancièresDisponibles.map((type) => ({
              value: type,
              label: getGarantiesFinancièresTypeLabel(type),
            }))}
            nativeSelectProps={{
              name: 'typeGarantiesFinancières',
              defaultValue: candidature.typeGarantiesFinancières,
              required: true,
              'aria-required': true,
              onChange: (e) => setTypeGf(e.target.value),
            }}
          />
          {typeGf === 'avec-date-échéance' && (
            <InputDate
              name="dateÉchéanceGf"
              label="Date d'échéance des Garanties Financières"
              required
              defaultValue={
                candidature.dateÉchéanceGf &&
                DateTime.convertirEnValueType(candidature.dateÉchéanceGf).formatter()
              }
              state={validationErrors['dateÉchéanceGf'] ? 'error' : 'default'}
              stateRelatedMessage={validationErrors['dateÉchéanceGf']}
            />
          )}
          {candidature.typeGarantiesFinancières && candidature.dateConstitutionGf && (
            <InputDate
              name="dateConstitutionGf"
              label={getGarantiesFinancièresDateLabel(candidature.typeGarantiesFinancières)}
              required
              defaultValue={DateTime.convertirEnValueType(
                candidature.dateConstitutionGf,
              ).formatter()}
              state={validationErrors['dateConstitutionGf'] ? 'error' : 'default'}
              stateRelatedMessage={validationErrors['dateConstitutionGf']}
            />
          )}
        </>
      ) : (
        <>
          <input
            type="hidden"
            name="typeGarantiesFinancières"
            value={candidature.typeGarantiesFinancières}
          />
          <input type="hidden" name="dateÉchéanceGf" value={candidature.dateÉchéanceGf} />
        </>
      )}
      {champsSupplémentaires.coefficientKChoisi && (
        <Select
          state={validationErrors['coefficientKChoisi'] ? 'error' : 'default'}
          stateRelatedMessage={validationErrors['coefficientKChoisi']}
          id="coefficientKChoisi"
          label={'Choix du coefficient K'}
          nativeSelectProps={{
            name: 'coefficientKChoisi',
            defaultValue: candidature.coefficientKChoisi ? 'true' : 'false',
            required: champsSupplémentaires.coefficientKChoisi.type === 'requis',
            'aria-required': true,
          }}
          disabled={champsSupplémentaires.coefficientKChoisi.type === 'défaut'}
          options={[
            { label: 'Oui', value: 'true' },
            { label: 'Non', value: 'false' },
          ]}
        />
      )}
      {champsSupplémentaires.autorisation && (
        <>
          <Select
            state={validationErrors['typeDAutorisation'] ? 'error' : 'default'}
            stateRelatedMessage={validationErrors['typeDAutorisation']}
            label="Type d'autorisation"
            nativeSelectProps={{
              name: 'typeDAutorisation',
              defaultValue: candidature.typeDAutorisation,
              required: champsSupplémentaires.autorisation.type === 'requis',
              'aria-required': true,
            }}
            options={Candidature.TypeAutorisation.types.map((type) => ({
              label: getTypeAutorisationLabel(type),
              value: type,
            }))}
          />
          <Input
            state={validationErrors['numéroDAutorisation'] ? 'error' : 'default'}
            stateRelatedMessage={validationErrors['numéroDAutorisation']}
            label="Numéro d'autorisation"
            nativeInputProps={{
              name: 'numéroDAutorisation',
              defaultValue: candidature.numéroDAutorisation,
              required: champsSupplémentaires.autorisation.type === 'requis',
              'aria-required': true,
            }}
          />
          <InputDate
            name="dateDAutorisation"
            label="Date d'obtention de l'autorisation"
            required={champsSupplémentaires.autorisation.type === 'requis' || undefined}
            defaultValue={
              candidature.dateDAutorisation &&
              DateTime.convertirEnValueType(candidature.dateDAutorisation).formatter()
            }
            state={validationErrors['dateDAutorisation'] ? 'error' : 'default'}
            stateRelatedMessage={validationErrors['dateDAutorisation']}
          />
        </>
      )}
      {champsSupplémentaires.installateur && (
        <Input
          state={validationErrors['installateur'] ? 'error' : 'default'}
          stateRelatedMessage={validationErrors['installateur']}
          label="Installateur (optionnel)"
          nativeInputProps={{
            name: 'installateur',
            defaultValue: candidature.installateur,
          }}
        />
      )}

      <RadioButtons
        state={validationErrors['doitRegenererAttestation'] ? 'error' : 'default'}
        stateRelatedMessage={validationErrors['doitRegenererAttestation']}
        legend={'Attestation de désignation'}
        disabled={!aUneAttestation}
        options={[
          {
            label: "Je souhaite régénérer l'attestation",
            nativeInputProps: {
              name: 'doitRegenererAttestation',
              value: 'true',
              required: true,
            },
          },
          {
            label: "Je ne souhaite pas régénérer l'attestation",
            nativeInputProps: {
              name: 'doitRegenererAttestation',
              value: 'false',
              required: true,
            },
          },
        ]}
      />
    </Form>
  );
};
