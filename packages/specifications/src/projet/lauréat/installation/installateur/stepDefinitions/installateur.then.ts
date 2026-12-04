import { Then as Alors } from '@cucumber/cucumber';
import { assert } from 'chai';
import { mediator } from 'mediateur';

import { mapToPlainObject } from '@potentiel-domain/core';
import type { Lauréat } from '@potentiel-domain/projet';
import { Option } from '@potentiel-libraries/monads';

import { expectFileContent, waitForExpect } from '#helpers';
import type { PotentielWorld } from '../../../../../potentiel.world.js';

Alors(
  "l'installateur du projet lauréat devrait être mis à jour",
  async function (this: PotentielWorld) {
    return waitForExpect(async () => {
      const { identifiantProjet } = this.lauréatWorld;

      const installateur = await mediator.send<Lauréat.Installation.ConsulterInstallateurQuery>({
        type: 'Lauréat.Installation.Query.ConsulterInstallateur',
        data: {
          identifiantProjet: identifiantProjet.formatter(),
        },
      });

      const actual = mapToPlainObject(installateur);
      const expected = mapToPlainObject(
        this.lauréatWorld.installationWorld.mapToExpected(identifiantProjet),
      );

      if (Option.isSome(actual) && Option.isSome(expected)) {
        actual.installateur.should.be.deep.equal(expected.installateur);
      } else {
        actual.should.be.deep.equal(expected);
      }
    });
  },
);

Alors(
  "le changement d'installateur devrait être consultable",
  async function (this: PotentielWorld) {
    return waitForExpect(async () => {
      const { identifiantProjet } = this.lauréatWorld;

      const changementEnregistré =
        await mediator.send<Lauréat.Installation.ConsulterChangementInstallateurQuery>({
          type: 'Lauréat.Installateur.Query.ConsulterChangementInstallateur',
          data: {
            identifiantProjet: identifiantProjet.formatter(),
            enregistréLe:
              this.lauréatWorld.installationWorld.installateurWorld
                .enregistrerChangementInstallateurFixture.enregistréLe,
          },
        });

      assert(Option.isSome(changementEnregistré), "Changement d'installateur non trouvé !");

      const actual = mapToPlainObject(changementEnregistré);

      const expected = mapToPlainObject(
        this.lauréatWorld.installationWorld.installateurWorld.mapChangementInstallateurToExpected(
          identifiantProjet,
        ),
      );

      actual.should.be.deep.equal(expected);

      await expectFileContent(
        changementEnregistré.changement.pièceJustificative,
        this.lauréatWorld.installationWorld.installateurWorld.mapJustificatifChangementInstallateurToExpected(),
      );
    });
  },
);
