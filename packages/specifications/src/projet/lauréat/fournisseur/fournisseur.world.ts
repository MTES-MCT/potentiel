import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { DateTime, Email } from '@potentiel-domain/common';
import { appelsOffreData } from '@potentiel-domain/inmemory-referential';
import { type Candidature, type IdentifiantProjet, Lauréat } from '@potentiel-domain/projet';

import { type FieldToExempleMapper, mapDateTime, mapNumber, mapToExemple } from '#helpers';
import {
  type EnregistrerChangementFournisseur,
  MettreÀJourFournisseurFixture,
} from './fixtures/mettreÀJourFournisseur.fixture.js';
import {
  type ModifierÉvaluationCarbone,
  ModifierÉvaluationCarboneFixture,
} from './fixtures/modifierÉvaluationCarbone.fixture.js';

export class FournisseurWorld {
  readonly modifierÉvaluationCarbone = new ModifierÉvaluationCarboneFixture();
  readonly mettreÀJourFournisseur = new MettreÀJourFournisseurFixture();

  mapExempleToFixtureValues(exemple: Record<string, string>) {
    const évaluationCarboneMap: FieldToExempleMapper<
      ModifierÉvaluationCarbone & EnregistrerChangementFournisseur
    > = {
      évaluationCarbone: ['évaluation carbone', mapNumber],
      misAJourLe: [`date d'enregistrement`, mapDateTime],
    };

    return mapToExemple(exemple, évaluationCarboneMap);
  }

  mapToExpected(
    identifiantProjet: IdentifiantProjet.ValueType,
    candidature: Candidature.ConsulterCandidatureReadModel,
  ) {
    const appelOffres = appelsOffreData.find(
      (ao) => ao.id === candidature.identifiantProjet.appelOffre,
    )!;
    const expected: Lauréat.Fournisseur.ConsulterFournisseurReadModel = {
      identifiantProjet,
      fournisseurs: this.mettreÀJourFournisseur.aÉtéCréé
        ? this.mettreÀJourFournisseur.fournisseurs.map(
            Lauréat.Fournisseur.Fournisseur.convertirEnValueType,
          )
        : candidature.dépôt.fournisseurs,
      évaluationCarboneSimplifiée: this.modifierÉvaluationCarbone.aÉtéCréé
        ? this.modifierÉvaluationCarbone.évaluationCarbone
        : this.mettreÀJourFournisseur.aÉtéCréé
          ? this.mettreÀJourFournisseur.évaluationCarbone
          : candidature.dépôt.evaluationCarboneSimplifiée,
      technologie:
        appelOffres.technologie ??
        (candidature.dépôt.technologie.formatter() as AppelOffre.Technologie),
      évaluationCarboneSimplifiéeInitiale: candidature.dépôt.evaluationCarboneSimplifiée,
    };

    return expected;
  }

  mapChangementToExpected(identifiantProjet: IdentifiantProjet.ValueType) {
    if (!this.mettreÀJourFournisseur.aÉtéCréé) {
      throw new Error(`Aucune information enregistrée n'a été créée dans FournisseurWorld`);
    }

    const expected: Lauréat.Fournisseur.ConsulterChangementFournisseurReadModel = {
      identifiantProjet,
      changement: {
        enregistréLe: DateTime.convertirEnValueType(this.mettreÀJourFournisseur.misAJourLe),
        enregistréPar: Email.convertirEnValueType(this.mettreÀJourFournisseur.misAJourPar),
        fournisseurs: this.mettreÀJourFournisseur.fournisseurs?.map(
          Lauréat.Fournisseur.Fournisseur.convertirEnValueType,
        ),
        évaluationCarboneSimplifiée: this.mettreÀJourFournisseur.évaluationCarbone,
        pièceJustificative: Lauréat.Fournisseur.DocumentFournisseur.pièceJustificative({
          identifiantProjet: identifiantProjet.formatter(),
          enregistréLe: DateTime.convertirEnValueType(
            this.mettreÀJourFournisseur.misAJourLe,
          ).formatter(),
          pièceJustificative: {
            format: this.mettreÀJourFournisseur.pièceJustificative.format,
          },
        }),
        raison: this.mettreÀJourFournisseur.raison,
      },
    };

    return expected;
  }
}
