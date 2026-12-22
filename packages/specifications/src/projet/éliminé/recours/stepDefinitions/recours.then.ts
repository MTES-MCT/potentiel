import { Then as Alors } from '@cucumber/cucumber';
import { assert, expect } from 'chai';
import { mediator } from 'mediateur';
import { match } from 'ts-pattern';

import { mapToPlainObject } from '@potentiel-domain/core';
import {
  type ConsulterNombreDemandesÀInstruireQuery,
  type IdentifiantProjet,
  Éliminé,
} from '@potentiel-domain/projet';
import { Option } from '@potentiel-libraries/monads';

import { expectFileContent, waitForExpect } from '#helpers';
import type { PotentielWorld } from '../../../../potentiel.world.js';

Alors(
  /le recours du projet éliminé devrait être(.*)demandé/,
  async function (this: PotentielWorld, etat: string) {
    if (etat.includes('de nouveau')) {
      this.éliminéWorld.recoursWorld.réinitialiserEnDemande();
    }

    await waitForExpect(async () =>
      vérifierRecours.call(
        this,
        this.éliminéWorld.identifiantProjet,
        Éliminé.Recours.StatutRecours.demandé,
      ),
    );
  },
);

Alors(
  /le recours du projet éliminé devrait être (annulé|rejeté|accordé|en instruction|archivé)$/,
  async function (
    this: PotentielWorld,
    state: 'annulé' | 'rejeté' | 'accordé' | 'en instruction' | 'archivé',
  ) {
    await waitForExpect(async () =>
      vérifierRecours.call(
        this,
        this.éliminéWorld.identifiantProjet,
        match(state)
          .with('annulé', () => Éliminé.Recours.StatutRecours.annulé)
          .with('archivé', () => Éliminé.Recours.StatutRecours.archivé)
          .with('en instruction', () => Éliminé.Recours.StatutRecours.enInstruction)
          .with('accordé', () => Éliminé.Recours.StatutRecours.accordé)
          .with('rejeté', () => Éliminé.Recours.StatutRecours.rejeté)
          .exhaustive(),
      ),
    );
  },
);

Alors(
  /^la dgec a (\d+) recours à instruire$/,
  async function (this: PotentielWorld, nombre: string) {
    await waitForExpect(async () => {
      const résultat = await mediator.send<ConsulterNombreDemandesÀInstruireQuery>({
        type: 'Projet.Query.ConsulterNombreDemandesÀInstruire',
        data: { utilisateur: this.utilisateurWorld.dgecFixture.email, autoritéCompétente: 'dgec' },
      });
      const recours = résultat.find((item) => item.domain === 'recours');
      assert.exists(recours);
      assert.equal(Number(recours.total), Number(nombre));
      assert.equal(Number(recours.new), Number(nombre));
    });
  },
);

Alors(
  'la précédente demande de recours devrait rester archivée',
  async function (this: PotentielWorld) {
    await waitForExpect(async () => {
      const résultat = await mediator.send<Éliminé.Recours.ListerDemandeRecoursQuery>({
        type: 'Éliminé.Recours.Query.ListerDemandeRecours',
        data: { utilisateur: this.utilisateurWorld.dgecFixture.email },
      });
      const résultatsPourProjet = résultat.items
        .filter((item) => item.identifiantProjet.estÉgaleÀ(this.éliminéWorld.identifiantProjet))
        .sort((a, b) => a.demandéLe.date.getTime() - b.demandéLe.date.getTime());

      expect(résultatsPourProjet).to.have.length.greaterThan(1);
      expect(résultatsPourProjet[résultatsPourProjet.length - 2].statut.estArchivé()).to.equal(
        true,
        'La dernière demande de recours devrait être archivée',
      );
    });
  },
);

async function vérifierRecours(
  this: PotentielWorld,
  identifiantProjet: IdentifiantProjet.ValueType,
  statut: Éliminé.Recours.StatutRecours.ValueType,
) {
  const recours = await mediator.send<Éliminé.Recours.ConsulterRecoursQuery>({
    type: 'Éliminé.Recours.Query.ConsulterRecours',
    data: {
      identifiantProjetValue: identifiantProjet.formatter(),
    },
  });

  const actuelRecours = mapToPlainObject(recours);
  const expectedRecours = mapToPlainObject(
    this.éliminéWorld.recoursWorld.mapToRecoursExpected(identifiantProjet, statut),
  );

  actuelRecours.should.be.deep.equal(expectedRecours);

  const demandeRecours = await mediator.send<Éliminé.Recours.ConsulterDemandeRecoursQuery>({
    type: 'Éliminé.Recours.Query.ConsulterDemandeRecours',
    data: {
      identifiantProjetValue: identifiantProjet.formatter(),
      dateDemandeValue: this.éliminéWorld.recoursWorld.demanderRecoursFixture.demandéLe,
    },
  });

  const actualDemandeRecours = mapToPlainObject(demandeRecours);
  const expectedDemandeRecours = mapToPlainObject(
    this.éliminéWorld.recoursWorld.mapToDemandeRecoursExpected(identifiantProjet, statut),
  );

  actualDemandeRecours.should.be.deep.equal(expectedDemandeRecours);

  assert(Option.isSome(demandeRecours));

  await expectFileContent(
    demandeRecours.demande.pièceJustificative,
    this.éliminéWorld.recoursWorld.demanderRecoursFixture.pièceJustificative,
  );

  if (this.éliminéWorld.recoursWorld.estArchivé) {
    return;
  }

  if (this.éliminéWorld.recoursWorld.accorderRecoursFixture.aÉtéCréé) {
    assert(demandeRecours.demande.accord, `L'accord de recours est absent`);
    await expectFileContent(
      demandeRecours.demande.accord.réponseSignée,
      this.éliminéWorld.recoursWorld.accorderRecoursFixture.réponseSignée,
    );
  }

  if (this.éliminéWorld.recoursWorld.rejeterRecoursFixture.aÉtéCréé) {
    assert(demandeRecours.demande.rejet, `Le rejet de recours est absent`);
    await expectFileContent(
      demandeRecours.demande.rejet.réponseSignée,
      this.éliminéWorld.recoursWorld.rejeterRecoursFixture.réponseSignée,
    );
  }
}
