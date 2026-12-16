import { Then as Alors } from '@cucumber/cucumber';
import { expect } from 'chai';

import { mapToPlainObject } from '@potentiel-domain/core';

import { waitForExpect } from '#helpers';
import type { PotentielWorld } from '../../potentiel.world.js';
import { listerNotifications } from '../helpers/listerNotifications.js';

Alors(
  `une notification {string} en date du {string} est consultable par la dreal`,
  async function (this: PotentielWorld, changement: string, date: string) {
    const identifiantUtilisateur = this.utilisateurWorld.drealFixture.email;

    const expected = mapToPlainObject(
      this.notificationWorld.mapToExpected({
        identifiantUtilisateur,
        data: { domaine: changement, date: new Date(date).toISOString() },
      }),
    );

    console.log('expected', expected);

    await waitForExpect(async () => {
      const items = await listerNotifications(identifiantUtilisateur);
      console.log('items', mapToPlainObject(items));

      expect(items).not.to.be.empty;
      expect(items.length).to.be.equal(1);
      expect(mapToPlainObject(items)).to.deep.include(expected);
    });
  },
);

Alors(
  `une notification {string} en date du {string} est marquée comme lue`,
  async function (this: PotentielWorld, changement: string, date: string) {
    const identifiantUtilisateur = this.utilisateurWorld.drealFixture.email;

    const expected = mapToPlainObject(
      this.notificationWorld.mapToExpected({
        identifiantUtilisateur,
        data: { domaine: changement, date: new Date(date).toISOString(), estLue: true },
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
