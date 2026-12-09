import { type DataTable, When as Quand } from '@cucumber/cucumber';
import { mediator } from 'mediateur';

import type { IdentifiantProjet, Lauréat } from '@potentiel-domain/projet';

import {
  convertFixtureFileToReadableStream,
  getEmailFromRôle,
  getRôle,
  type RôleUtilisateur,
} from '#helpers';
import type { PotentielWorld } from '../../../../potentiel.world.js';
import type { EnregistrerChangementProducteurFixture } from '../fixture/enregistrerChangementProducteur.fixture.js';

Quand(
  'le porteur enregistre un changement de producteur avec :',
  async function (this: PotentielWorld, datatable: DataTable) {
    try {
      const partialFixture =
        this.lauréatWorld.producteurWorld.enregistrerChangementProducteurFixture.mapExempleToFixtureValues(
          datatable.rowsHash(),
        );

      await enregistrerChangementProducteur.call(this, partialFixture);
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  /le porteur enregistre un changement de producteur (?:(avec une valeur identique) )?pour le projet lauréat$/,
  async function (this: PotentielWorld, avecValeurIdentique?: 'avec une valeur identique') {
    try {
      await enregistrerChangementProducteur.call(
        this,
        avecValeurIdentique
          ? {
              producteur: this.candidatureWorld.importerCandidature.dépôtValue.nomCandidat,
              siret:
                this.candidatureWorld.importerCandidature.dépôtValue.numéroIdentification?.siret,
            }
          : {},
      );
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  /(le porteur|la dreal|la dgec) corrige le numéro d'identification du projet lauréat$/,
  async function (this: PotentielWorld, rôleUtilisateur: RôleUtilisateur) {
    try {
      await corrigerNuméroIdentification.call(this, rôleUtilisateur);
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  "le porteur corrige le numéro d'identification du projet lauréat avec une valeur identique",
  async function (this: PotentielWorld) {
    try {
      await corrigerNuméroIdentification.call(this, 'le porteur', {
        siret: this.candidatureWorld.importerCandidature.dépôtValue.numéroIdentification?.siret,
      });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  'la DGEC modifie le producteur du projet {lauréat-éliminé}',
  async function (this: PotentielWorld, statutProjet: 'lauréat' | 'éliminé') {
    try {
      const { identifiantProjet } =
        statutProjet === 'éliminé' ? this.éliminéWorld : this.lauréatWorld;

      await modifierProducteur.call(this, identifiantProjet);
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  'la DGEC modifie le producteur avec :',
  async function (this: PotentielWorld, datatable: DataTable) {
    const exemple = datatable.rowsHash();
    try {
      const { identifiantProjet } = this.lauréatWorld;

      await modifierProducteur.call(this, identifiantProjet, {
        producteur: this.candidatureWorld.importerCandidature.dépôtValue.nomCandidat,
        siret: this.candidatureWorld.importerCandidature.dépôtValue.numéroIdentification?.siret,
        ...this.lauréatWorld.producteurWorld.modifierProducteurFixture.mapExempleToFixtureValues(
          exemple,
        ),
      });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  'la DGEC modifie le producteur avec des valeurs identiques pour le projet lauréat',
  async function (this: PotentielWorld) {
    try {
      await modifierProducteur.call(this, this.lauréatWorld.identifiantProjet, {
        producteur: this.candidatureWorld.importerCandidature.dépôtValue.nomCandidat,
        siret: this.candidatureWorld.importerCandidature.dépôtValue.numéroIdentification?.siret,
      });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

type ModifierProducteurProps = { producteur: string; siret: string };

async function enregistrerChangementProducteur(
  this: PotentielWorld,
  partialFixture: Partial<EnregistrerChangementProducteurFixture>,
) {
  const identifiantProjet = this.lauréatWorld.identifiantProjet;

  const { pièceJustificative, enregistréLe, enregistréPar, producteur, siret } =
    this.lauréatWorld.producteurWorld.enregistrerChangementProducteurFixture.créer({
      ...partialFixture,
      enregistréPar: this.utilisateurWorld.porteurFixture.email,
    });

  await mediator.send<Lauréat.Producteur.EnregistrerChangementProducteurUseCase>({
    type: 'Lauréat.Producteur.UseCase.EnregistrerChangement',
    data: {
      producteurValue: producteur,
      dateChangementValue: enregistréLe,
      identifiantUtilisateurValue: enregistréPar,
      identifiantProjetValue: identifiantProjet.formatter(),
      pièceJustificativeValue: convertFixtureFileToReadableStream(pièceJustificative),
      numéroIdentificationValue: { siret },
    },
  });
}

async function corrigerNuméroIdentification(
  this: PotentielWorld,
  rôle: RôleUtilisateur,
  data?: Partial<ModifierProducteurProps>,
) {
  const identifiantProjet = this.lauréatWorld.identifiantProjet;

  const { pièceJustificative, corrigéLe, corrigéPar, siret } =
    this.lauréatWorld.producteurWorld.corrigerNuméroIdentificationFixture.créer({
      corrigéPar: getEmailFromRôle.call(this, rôle),

      ...data,
    });

  const rôleUtilisateurValue = getRôle.call(this, rôle);

  await mediator.send<Lauréat.Producteur.CorrigerNuméroIdentificationUseCase>({
    type: 'Lauréat.Producteur.UseCase.CorrigerNuméroIdentification',
    data: {
      dateCorrectionValue: corrigéLe,
      identifiantUtilisateurValue: corrigéPar,
      rôleUtilisateurValue: rôleUtilisateurValue,
      identifiantProjetValue: identifiantProjet.formatter(),
      pièceJustificativeValue: convertFixtureFileToReadableStream(pièceJustificative),
      numéroIdentificationValue: { siret },
    },
  });
}

async function modifierProducteur(
  this: PotentielWorld,
  identifiantProjet: IdentifiantProjet.ValueType,
  data?: Partial<ModifierProducteurProps>,
) {
  const { modifiéLe, modifiéPar, producteur, raison, siret } =
    this.lauréatWorld.producteurWorld.modifierProducteurFixture.créer({
      modifiéPar: this.utilisateurWorld.dgecFixture.email,
      ...data,
    });

  await mediator.send<Lauréat.Producteur.ModifierProducteurUseCase>({
    type: 'Lauréat.Producteur.UseCase.ModifierProducteur',
    data: {
      producteurValue: producteur,
      dateModificationValue: modifiéLe,
      identifiantUtilisateurValue: modifiéPar,
      identifiantProjetValue: identifiantProjet.formatter(),
      raisonValue: raison,
      numéroIdentificationValue: { siret },
    },
  });
}
