import { Then as Alors, type DataTable } from '@cucumber/cucumber';
import { expect } from 'chai';

import { mapToPlainObject } from '@potentiel-domain/core';

import { waitForExpect } from '#helpers';
import type { PotentielWorld } from '../../potentiel.world.js';
import { listerNotifications } from '../helpers/listerNotifications.js';

// ajouter un world ??
// Et une tâche indiquant de "transmettre une référence de raccordement" n'est plus consultable dans la liste des tâches du porteur pour le projet

// une notificaiton relative au ... en date du ... a été ajoutée pour la dreal
Alors(
  `une notification a été ajoutée pour la dreal avec :`,
  async function (this: PotentielWorld, dataTable: DataTable) {
    const identifiantUtilisateur = this.utilisateurWorld.drealFixture.email;

    const expected = mapToPlainObject(
      this.notificationWorld.mapToExpected({
        identifiantUtilisateur,
        exemple: dataTable.rowsHash(),
      }),
    );

    await waitForExpect(async () => {
      const items = await listerNotifications(identifiantUtilisateur);

      expect(items).not.to.be.empty;
      expect(items.length).to.be.equal(1);

      expect(mapToPlainObject(items)).to.deep.include(expected);
    });
  },
);

Alors('la notification a été marquée comme lue', async function (this: PotentielWorld) {
  await waitForExpect(async () => {
    const identifiantUtilisateur = this.utilisateurWorld.drealFixture.email;

    const expected = mapToPlainObject(
      this.notificationWorld.mapToExpected({
        identifiantUtilisateur,
      }),
    );
    const items = await listerNotifications(identifiantUtilisateur);
    expect(items.length).to.be.equal(1);
    expect(mapToPlainObject(items)).to.deep.include(expected);
  });
});
