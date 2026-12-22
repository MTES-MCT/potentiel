import { type DataTable, When as Quand } from '@cucumber/cucumber';
import { mediator } from 'mediateur';

import { DateTime } from '@potentiel-domain/common';
import { type Candidature, IdentifiantProjet, type Lauréat } from '@potentiel-domain/projet';

import type { PotentielWorld } from '../../potentiel.world.js';
import { notifierLauréat } from '../../projet/lauréat/stepDefinitions/lauréat.given.js';
import { notifierÉliminé } from '../../projet/éliminé/stepDefinitions/éliminé.given.js';
import { importerCandidature } from './candidature.given.js';

Quand(
  `le DGEC validateur importe la candidature {string} avec :`,
  async function (this: PotentielWorld, nomProjet: string, table: DataTable) {
    const exemple = table.rowsHash();
    try {
      await importerCandidature.call(this, {
        nomProjet,
        statut: 'classé',
        ...this.candidatureWorld.mapExempleToFixtureValues(exemple),
      });
    } catch (e) {
      this.error = e as Error;
    }
  },
);

Quand(
  `le DGEC validateur importe la candidature éliminée {string} avec :`,
  async function (this: PotentielWorld, nomProjet: string, table: DataTable) {
    const exemple = table.rowsHash();
    try {
      await importerCandidature.call(this, {
        nomProjet,
        statut: 'éliminé',
        ...this.candidatureWorld.mapExempleToFixtureValues(exemple),
      });
    } catch (e) {
      this.error = e as Error;
    }
  },
);

Quand(
  'le DGEC validateur corrige la candidature avec :',
  async function (this: PotentielWorld, table: DataTable) {
    const exemple = table.rowsHash();
    await corrigerCandidature.call(this, exemple);
  },
);

Quand(
  'le DGEC validateur corrige la candidature sans modification',
  async function (this: PotentielWorld) {
    await corrigerCandidature.call(this);
  },
);

Quand('le DGEC validateur notifie la candidature lauréate', async function (this: PotentielWorld) {
  const dateDésignation = DateTime.now().formatter();
  try {
    await notifierLauréat.call(this, dateDésignation);
  } catch (error) {
    this.error = error as Error;
  }
});

Quand('le DGEC validateur notifie la candidature éliminée', async function (this: PotentielWorld) {
  const dateDésignation = DateTime.now().formatter();

  try {
    await notifierÉliminé.call(this, dateDésignation);
  } catch (error) {
    this.error = error as Error;
  }
});

Quand(
  'le DGEC validateur notifie la candidature lauréate le {string}',
  async function (this: PotentielWorld, dateNotification: string) {
    const dateDésignation = DateTime.convertirEnValueType(
      new Date(dateNotification).toISOString(),
    ).formatter();

    await notifierLauréat.call(this, dateDésignation);
  },
);

export async function corrigerCandidature(this: PotentielWorld, exemple?: Record<string, string>) {
  const changedValues = this.candidatureWorld.mapExempleToFixtureValues(exemple ?? {});

  const dateDAutorisation =
    changedValues.dépôt.autorisation.date ??
    this.candidatureWorld.importerCandidature.dépôtValue.autorisation?.date;

  const numéroDAutorisation =
    changedValues.dépôt.autorisation.numéro ??
    this.candidatureWorld.importerCandidature.dépôtValue.autorisation?.numéro;

  const typeDAutorisation =
    changedValues.dépôt.autorisation.type ??
    this.candidatureWorld.importerCandidature.dépôtValue.autorisation?.type;

  const attestationConstitutionGf = {
    ...this.candidatureWorld.importerCandidature.dépôtValue.attestationConstitutionGf,
    ...changedValues.dépôt.attestationConstitutionGf,
  };

  const dispositifDeStockageValue = {
    ...this.candidatureWorld.importerCandidature.dépôtValue.dispositifDeStockage,
    ...changedValues.dépôt.dispositifDeStockage,
  };

  const typeNatureDeLExploitation =
    changedValues.dépôt.natureDeLExploitation.typeNatureDeLExploitation ??
    this.candidatureWorld.importerCandidature.dépôtValue.natureDeLExploitation
      ?.typeNatureDeLExploitation;

  const tauxPrévisionnelACI =
    changedValues.dépôt.natureDeLExploitation.tauxPrévisionnelACI ??
    this.candidatureWorld.importerCandidature.dépôtValue.natureDeLExploitation?.tauxPrévisionnelACI;

  const tauxPrévisionnelACC =
    changedValues.dépôt.natureDeLExploitation.tauxPrévisionnelACC ??
    this.candidatureWorld.importerCandidature.dépôtValue.natureDeLExploitation?.tauxPrévisionnelACC;

  const référenceRaccordement =
    changedValues.dépôt.raccordements?.[0]?.référence ??
    this.candidatureWorld.importerCandidature.dépôtValue.raccordements?.[0]?.référence;

  const dateQualificationRaccordement =
    changedValues.dépôt.raccordements?.[0]?.dateQualification ??
    this.candidatureWorld.importerCandidature.dépôtValue.raccordements?.[0]?.dateQualification;

  const { identifiantProjet, dépôtValue, instructionValue, corrigéLe, corrigéPar, détailsValue } =
    this.candidatureWorld.corrigerCandidature.créer({
      identifiantProjet: {
        ...IdentifiantProjet.convertirEnValueType(
          this.candidatureWorld.importerCandidature.identifiantProjet,
        ),
        ...changedValues.identifiantProjet,
      },
      dépôtValue: {
        ...this.candidatureWorld.importerCandidature.dépôtValue,
        ...changedValues.dépôt,
        dispositifDeStockage:
          dispositifDeStockageValue.installationAvecDispositifDeStockage !== undefined
            ? (dispositifDeStockageValue as Lauréat.Installation.DispositifDeStockage.RawType)
            : undefined,
        natureDeLExploitation: typeNatureDeLExploitation
          ? { typeNatureDeLExploitation, tauxPrévisionnelACI, tauxPrévisionnelACC }
          : undefined,
        localité: {
          ...this.candidatureWorld.importerCandidature.dépôtValue.localité,
          ...changedValues.dépôt.localité,
        },
        autorisation:
          dateDAutorisation && numéroDAutorisation && typeDAutorisation
            ? {
                date: dateDAutorisation,
                numéro: numéroDAutorisation,
                type: typeDAutorisation,
              }
            : undefined,
        fournisseurs: this.candidatureWorld.importerCandidature.dépôtValue.fournisseurs,
        attestationConstitutionGf: attestationConstitutionGf.format
          ? { format: attestationConstitutionGf.format }
          : undefined,
        raccordements:
          référenceRaccordement && dateQualificationRaccordement
            ? [
                {
                  référence: référenceRaccordement,
                  dateQualification: dateQualificationRaccordement,
                },
              ]
            : undefined,
        coordonnées:
          changedValues.dépôt.coordonnées?.latitude !== undefined &&
          changedValues.dépôt.coordonnées?.longitude !== undefined
            ? {
                latitude: changedValues.dépôt.coordonnées.latitude,
                longitude: changedValues.dépôt.coordonnées.longitude,
              }
            : undefined,
      },
      instructionValue: {
        ...this.candidatureWorld.importerCandidature.instructionValue,
        ...changedValues.instruction,
      },

      détailsValue: exemple?.détails ? JSON.parse(exemple.détails) : undefined,
      corrigéLe: DateTime.now().formatter(),
      corrigéPar: this.utilisateurWorld.validateurFixture.email,
    });

  try {
    await mediator.send<Candidature.CorrigerCandidatureUseCase>({
      type: 'Candidature.UseCase.CorrigerCandidature',
      data: {
        identifiantProjetValue: identifiantProjet,
        dépôtValue,
        instructionValue,
        corrigéLe,
        corrigéPar,
        détailsValue,
        doitRégénérerAttestation:
          exemple?.['doit régénérer attestation'] === 'oui' ? true : undefined,
      },
    });
  } catch (error) {
    this.error = error as Error;
  }
}
