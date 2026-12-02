import { Then as Alors, type DataTable } from '@cucumber/cucumber';
import { expect } from 'chai';

import { mapToPlainObject } from '@potentiel-domain/core';

import { waitForExpect } from '#helpers';
import type { PotentielWorld } from '../../potentiel.world.js';
import { listerNotifications } from '../helpers/listerNotifications.js';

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

      expect(items.length).to.be.equal(1);
      expect(mapToPlainObject(items)).to.deep.include(expected);
    });
  },
);

Alors(
  /la notification a été supprimée$|aucune notification n'a été ajoutée pour la dreal$/,
  async function (this: PotentielWorld) {
    await waitForExpect(async () => {
      const items = await listerNotifications(this.utilisateurWorld.drealFixture.email);
      expect(items).to.be.empty;
    });
  },
);
