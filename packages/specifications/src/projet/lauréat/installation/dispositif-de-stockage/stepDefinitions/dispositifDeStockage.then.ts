import { Then as Alors } from '@cucumber/cucumber';
import { assert } from 'chai';
import { mediator } from 'mediateur';

import { mapToPlainObject } from '@potentiel-domain/core';
import type { Lauréat } from '@potentiel-domain/projet';
import { Option } from '@potentiel-libraries/monads';

import { expectFileContent, waitForExpect } from '#helpers';
import type { PotentielWorld } from '../../../../../potentiel.world.js';

Alors(
  'le changement de dispositif de stockage devrait être consultable',
  async function (this: PotentielWorld) {
    return waitForExpect(async () => {
      const { identifiantProjet } = this.lauréatWorld;

      const changementEnregistré =
        await mediator.send<Lauréat.Installation.ConsulterChangementDispositifDeStockageQuery>({
          type: 'Lauréat.Installation.Query.ConsulterChangementDispositifDeStockage',
          data: {
            identifiantProjet: identifiantProjet.formatter(),
            enregistréLe:
              this.lauréatWorld.installationWorld.dispositifDeStockageWorld
                .enregistrerChangementDispositifDeStockageFixture.enregistréLe,
          },
        });

      assert(
        Option.isSome(changementEnregistré),
        'Changement de dispositif de stockage non trouvé !',
      );

      const actual = mapToPlainObject(changementEnregistré);

      const expected = mapToPlainObject(
        this.lauréatWorld.installationWorld.dispositifDeStockageWorld.mapChangementDispositifDeStockageToExpected(
          identifiantProjet,
        ),
      );

      actual.should.be.deep.equal(expected);

      await expectFileContent(
        changementEnregistré.changement.pièceJustificative,
        this.lauréatWorld.installationWorld.dispositifDeStockageWorld.mapJustificatifChangementDispositifDeStockageToExpected(),
      );
    });
  },
);

Alors(
  'le dispositif de stockage du projet lauréat devrait être mise à jour',
  async function (this: PotentielWorld) {
    return waitForExpect(async () => {
      const { identifiantProjet } = this.lauréatWorld;

      const dispositifDeStockage =
        await mediator.send<Lauréat.Installation.ConsulterDispositifDeStockageQuery>({
          type: 'Lauréat.Installation.Query.ConsulterDispositifDeStockage',
          data: {
            identifiantProjet: identifiantProjet.formatter(),
          },
        });

      const actual = mapToPlainObject(dispositifDeStockage);
      const expected = mapToPlainObject(
        this.lauréatWorld.installationWorld.mapToExpected(identifiantProjet),
      );

      if (Option.isSome(actual) && Option.isSome(expected)) {
        actual.dispositifDeStockage.should.be.deep.equal(expected.dispositifDeStockage);
      } else {
        actual.should.be.deep.equal(expected);
      }
    });
  },
);
