import { Then as Alors } from '@cucumber/cucumber';
import { assert, expect } from 'chai';
import { mediator } from 'mediateur';

import { mapToPlainObject } from '@potentiel-domain/core';
import type { Lauréat } from '@potentiel-domain/projet';
import { Option } from '@potentiel-libraries/monads';

import { waitForExpect } from '#helpers';
import type { PotentielWorld } from '../../../../../potentiel.world.js';

Alors(
  `le dossier est consultable dans la liste des dossiers de raccordement du projet lauréat`,
  async function (this: PotentielWorld) {
    const { identifiantProjet } = this.lauréatWorld;
    await waitForExpect(async () => {
      const actual = await mediator.send<Lauréat.Raccordement.ConsulterRaccordementQuery>({
        type: 'Lauréat.Raccordement.Query.ConsulterRaccordement',
        data: {
          identifiantProjetValue: identifiantProjet.formatter(),
        },
      });

      if (Option.isNone(actual)) {
        throw new Error('Raccordement inconnu');
      }

      actual.dossiers
        .map((d) => d.référence.formatter())
        .should.contain(this.lauréatWorld.raccordementWorld.référenceDossier);
    });
  },
);

Alors(
  'le projet lauréat devrait avoir {int} dossiers de raccordement',
  async function (this: PotentielWorld, nombreDeDemandes: number) {
    const { identifiantProjet } = this.lauréatWorld;

    await waitForExpect(async () => {
      const actual = await mediator.send<Lauréat.Raccordement.ConsulterRaccordementQuery>({
        type: 'Lauréat.Raccordement.Query.ConsulterRaccordement',
        data: {
          identifiantProjetValue: identifiantProjet.formatter(),
        },
      });

      if (Option.isNone(actual)) {
        throw new Error('Raccordement inconnu');
      }

      actual.dossiers.should.length(nombreDeDemandes);
    });
  },
);

Alors(
  `le dossier ne devrait plus être consultable dans la liste des dossiers du raccordement pour le projet`,
  async function (this: PotentielWorld) {
    const { identifiantProjet } = this.lauréatWorld;
    const { référenceDossier } = this.lauréatWorld.raccordementWorld;
    await waitForExpect(async () => {
      const raccordementDuProjet =
        await mediator.send<Lauréat.Raccordement.ConsulterRaccordementQuery>({
          type: 'Lauréat.Raccordement.Query.ConsulterRaccordement',
          data: {
            identifiantProjetValue: identifiantProjet.formatter(),
          },
        });

      if (Option.isNone(raccordementDuProjet)) {
        throw new Error('Raccordement inconnu');
      }

      const dossierCible = raccordementDuProjet.dossiers.find(
        (d) => d.référence.formatter() === référenceDossier,
      );

      expect(dossierCible).to.be.undefined;

      const dossierRaccordement =
        await mediator.send<Lauréat.Raccordement.ConsulterDossierRaccordementQuery>({
          type: 'Lauréat.Raccordement.Query.ConsulterDossierRaccordement',
          data: {
            identifiantProjetValue: identifiantProjet.formatter(),
            référenceDossierRaccordementValue: référenceDossier,
          },
        });

      expect(Option.isNone(dossierRaccordement)).to.be.true;
    });
  },
);

Alors(
  `aucun raccordement ni dossier de raccordement ne devrait être consultable pour le projet`,
  async function (this: PotentielWorld) {
    const { identifiantProjet } = this.lauréatWorld;
    const { référenceDossier } =
      this.lauréatWorld.raccordementWorld.demandeComplèteDeRaccordement.transmettreFixture;
    await waitForExpect(async () => {
      const raccordement = await mediator.send<Lauréat.Raccordement.ConsulterRaccordementQuery>({
        type: 'Lauréat.Raccordement.Query.ConsulterRaccordement',
        data: {
          identifiantProjetValue: identifiantProjet.formatter(),
        },
      });

      expect(Option.isNone(raccordement)).to.be.true;

      const dossierRaccordement =
        await mediator.send<Lauréat.Raccordement.ConsulterDossierRaccordementQuery>({
          type: 'Lauréat.Raccordement.Query.ConsulterDossierRaccordement',
          data: {
            identifiantProjetValue: identifiantProjet.formatter(),
            référenceDossierRaccordementValue: référenceDossier,
          },
        });

      expect(Option.isNone(dossierRaccordement)).to.be.true;

      const listeRaccordement =
        await mediator.send<Lauréat.Raccordement.ListerDossierRaccordementQuery>({
          type: 'Lauréat.Raccordement.Query.ListerDossierRaccordementQuery',
          data: {
            utilisateur: this.utilisateurWorld.dgecFixture.email,
          },
        });

      const dossierCible = listeRaccordement.items.find(
        (d) => d.référenceDossier.formatter() === référenceDossier,
      );

      expect(dossierCible).to.be.undefined;
    });
  },
);

Alors(
  /le dossier de raccordement du projet lauréat devrait être (complet|incomplet)$/,
  async function (this: PotentielWorld, complétude: 'complet' | 'incomplet') {
    const { identifiantProjet } = this.lauréatWorld;
    const { référenceDossier } = this.lauréatWorld.raccordementWorld;

    await waitForExpect(async () => {
      const dossierRaccordement =
        await mediator.send<Lauréat.Raccordement.ConsulterDossierRaccordementQuery>({
          type: 'Lauréat.Raccordement.Query.ConsulterDossierRaccordement',
          data: {
            identifiantProjetValue: identifiantProjet.formatter(),
            référenceDossierRaccordementValue: référenceDossier,
          },
        });

      assert(Option.isSome(dossierRaccordement), 'Le dossier de raccordement devrait exister');
      vérifierDossierRaccordement.call(this, dossierRaccordement);

      expect(dossierRaccordement.estComplet).to.equal(complétude === 'complet');
    });
  },
);

export function vérifierDossierRaccordement(
  this: PotentielWorld,
  dossierRaccordement: Option.Type<Lauréat.Raccordement.ConsulterDossierRaccordementReadModel>,
): asserts dossierRaccordement is Lauréat.Raccordement.ConsulterDossierRaccordementReadModel {
  const { dossier: expectedDossier } = mapToPlainObject(
    this.lauréatWorld.raccordementWorld.mapToExpected(),
  );

  const actualDossierRaccordement = mapToPlainObject(dossierRaccordement);

  if (Option.isSome(actualDossierRaccordement)) {
    const { miseÀJourLe: _, ...restDossier } = actualDossierRaccordement;

    restDossier.should.be.deep.equal(
      expectedDossier,
      `le dossier de raccordement n'est pas identique`,
    );
    return;
  }

  actualDossierRaccordement.should.be.deep.equal(
    expectedDossier,
    `le dossier de raccordement n'est pas identique`,
  );
}
