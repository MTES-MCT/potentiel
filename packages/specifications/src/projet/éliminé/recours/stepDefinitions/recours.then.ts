import { Then as Alors } from '@cucumber/cucumber';
import { assert } from 'chai';
import { mediator } from 'mediateur';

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
      this.éliminéWorld.recoursWorld.reinitialiserEnDemande();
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

Alors(`le recours du projet éliminé devrait être annulé`, async function (this: PotentielWorld) {
  await waitForExpect(async () =>
    vérifierRecours.call(
      this,
      this.éliminéWorld.identifiantProjet,
      Éliminé.Recours.StatutRecours.annulé,
    ),
  );
});

Alors(`le recours du projet éliminé devrait être rejeté`, async function (this: PotentielWorld) {
  await waitForExpect(async () =>
    vérifierRecours.call(
      this,
      this.éliminéWorld.identifiantProjet,
      Éliminé.Recours.StatutRecours.rejeté,
    ),
  );
});

Alors(`le recours du projet éliminé devrait être accordé`, async function (this: PotentielWorld) {
  await waitForExpect(async () =>
    vérifierRecours.call(
      this,
      this.éliminéWorld.identifiantProjet,
      Éliminé.Recours.StatutRecours.accordé,
    ),
  );
});

Alors(
  `la demande de recours du projet éliminé devrait être en instruction`,
  async function (this: PotentielWorld) {
    await waitForExpect(async () =>
      vérifierRecours.call(
        this,
        this.éliminéWorld.identifiantProjet,
        Éliminé.Recours.StatutRecours.enInstruction,
      ),
    );
  },
);

Alors(
  /^la demande de recours a le statut (archivé|demandé|en-instruction)$/,
  async function (this: PotentielWorld, statut: string) {
    await waitForExpect(async () => {
      const demande = await mediator.send<Éliminé.Recours.ConsulterDemandeRecoursQuery>({
        type: 'Éliminé.Recours.Query.ConsulterDemandeRecours',
        data: {
          identifiantProjetValue: this.éliminéWorld.identifiantProjet.formatter(),
          dateDemandeValue: this.éliminéWorld.recoursWorld.demanderRecoursFixture.demandéLe,
        },
      });
      assert(Option.isSome(demande));
      assert.equal(demande.statut.statut, statut);
    });
  },
);

Alors(
  `l'instruction de la demande de recours est conservée`,
  async function (this: PotentielWorld) {
    await waitForExpect(async () => {
      const demande = await mediator.send<Éliminé.Recours.ConsulterDemandeRecoursQuery>({
        type: 'Éliminé.Recours.Query.ConsulterDemandeRecours',
        data: {
          identifiantProjetValue: this.éliminéWorld.identifiantProjet.formatter(),
          dateDemandeValue: this.éliminéWorld.recoursWorld.demanderRecoursFixture.demandéLe,
        },
      });
      assert(Option.isSome(demande));
      const instructionFixture = this.éliminéWorld.recoursWorld.passerRecoursEnInstructionFixture;
      if (instructionFixture.aÉtéCréé) {
        assert.exists(demande.demande.instruction);
        assert.equal(
          demande.demande.instruction.passéEnInstructionLe.formatter(),
          instructionFixture.passéEnInstructionLe,
        );
        assert.equal(
          demande.demande.instruction.passéEnInstructionPar.formatter(),
          instructionFixture.passéEnInstructionPar,
        );
      } else {
        assert.isUndefined(demande.demande.instruction);
      }
      const recours = await mediator.send<Éliminé.Recours.ConsulterRecoursQuery>({
        type: 'Éliminé.Recours.Query.ConsulterRecours',
        data: { identifiantProjetValue: this.éliminéWorld.identifiantProjet.formatter() },
      });
      assert(Option.isSome(recours));
      assert.equal(
        recours.statut.statut,
        instructionFixture.aÉtéCréé ? 'en-instruction' : 'demandé',
      );
    });
  },
);

Alors(
  /^l'historique du recours contient (l'archivage|le désarchivage) par la (dgec|dreal)$/,
  async function (this: PotentielWorld, action: string, rôle: 'dgec' | 'dreal') {
    await waitForExpect(async () => {
      const historique = await mediator.send<Éliminé.Recours.ListerHistoriqueRecoursProjetQuery>({
        type: 'Éliminé.Query.ListerHistoriqueRecoursProjet',
        data: { identifiantProjet: this.éliminéWorld.identifiantProjet.formatter() },
      });
      const email =
        rôle === 'dgec'
          ? this.utilisateurWorld.dgecFixture.email
          : this.utilisateurWorld.drealFixture.email;
      const événement = historique.items.find((item) =>
        action === "l'archivage"
          ? item.type === 'RecoursArchivé-V1' &&
            item.payload.archivéPar === email &&
            item.payload.archivéLe ===
              this.éliminéWorld.recoursWorld.archiverDemandeFixture.values.archivéLe
          : item.type === 'RecoursDésarchivé-V1' &&
            item.payload.désarchivéPar === email &&
            item.payload.désarchivéLe ===
              this.éliminéWorld.recoursWorld.désarchiverDemandeFixture.values.désarchivéLe,
      );

      assert.exists(événement);
    });
  },
);

Alors(
  /^la précédente demande de recours a le statut (archivé|demandé)$/,
  async function (this: PotentielWorld, statut: string) {
    const dateDemandeValue =
      this.éliminéWorld.recoursWorld.demanderRecoursFixture.demandéLePrécédent;
    assert.exists(dateDemandeValue);
    await waitForExpect(async () => {
      const demande = await mediator.send<Éliminé.Recours.ConsulterDemandeRecoursQuery>({
        type: 'Éliminé.Recours.Query.ConsulterDemandeRecours',
        data: {
          identifiantProjetValue: this.éliminéWorld.identifiantProjet.formatter(),
          dateDemandeValue,
        },
      });
      assert(Option.isSome(demande));
      assert.equal(demande.statut.statut, statut);
      if (statut === 'demandé') {
        const recours = await mediator.send<Éliminé.Recours.ConsulterRecoursQuery>({
          type: 'Éliminé.Recours.Query.ConsulterRecours',
          data: { identifiantProjetValue: this.éliminéWorld.identifiantProjet.formatter() },
        });
        assert(Option.isSome(recours));
        assert.equal(recours.dateDemande.formatter(), dateDemandeValue);
        assert.equal(recours.statut.statut, statut);
      }
    });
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
