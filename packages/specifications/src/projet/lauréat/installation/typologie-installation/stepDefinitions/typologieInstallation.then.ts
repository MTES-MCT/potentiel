import { Then as Alors } from '@cucumber/cucumber';
import { mediator } from 'mediateur';

import { mapToPlainObject } from '@potentiel-domain/core';
import type { Lauréat } from '@potentiel-domain/projet';
import { Option } from '@potentiel-libraries/monads';

import { waitForExpect } from '#helpers';
import type { PotentielWorld } from '../../../../../potentiel.world.js';

Alors(
  'la typologie du projet lauréat devrait être mise à jour',
  async function (this: PotentielWorld) {
    return waitForExpect(async () => {
      const { identifiantProjet } = this.lauréatWorld;

      const typologieInstallation =
        await mediator.send<Lauréat.Installation.ConsulterTypologieInstallationQuery>({
          type: 'Lauréat.Installation.Query.ConsulterTypologieInstallation',
          data: {
            identifiantProjet: identifiantProjet.formatter(),
          },
        });

      const actual = mapToPlainObject(typologieInstallation);
      const expected = mapToPlainObject(
        this.lauréatWorld.installationWorld.mapToExpected(identifiantProjet),
      );

      if (Option.isSome(actual) && Option.isSome(expected)) {
        actual.typologieInstallation.should.be.deep.equal(expected.typologieInstallation);
      } else {
        actual.should.be.deep.equal(expected);
      }
    });
  },
);
