import { When as Quand } from '@cucumber/cucumber';
import { faker } from '@faker-js/faker';
import { mediator } from 'mediateur';

import type { DateTime } from '@potentiel-domain/common';
import type { Lauréat } from '@potentiel-domain/projet';
import { Role } from '@potentiel-domain/utilisateur';

import type { PotentielWorld } from '../../../../potentiel.world.js';
import {
  accorderAbandon,
  annulerDemandeAbandon,
  archiverDemandeAbandon,
  confirmerAbandon,
  demanderAbandon,
  demanderConfirmationAbandon,
  demanderPreuveRecandidature,
  passerDemandeAbandonEnInstruction,
  rejeterAbandon,
  transmettrePreuveRecandidature,
} from './abandon.stepHelpers.js';

Quand(
  /^la (dgec|dreal) archive la demande d'abandon$/,
  async function (this: PotentielWorld, rôle: 'dgec' | 'dreal') {
    try {
      await archiverDemandeAbandon(this, { rôle });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  /^la (dgec|dreal) désarchive la demande d'abandon$/,
  async function (this: PotentielWorld, rôle: 'dgec' | 'dreal') {
    try {
      const fixture = this.lauréatWorld.abandonWorld.désarchiverDemandeFixture.créer({
        désarchivéPar: this.utilisateurWorld.récupérerEmailSelonRôle(rôle),
      });

      await mediator.send<Lauréat.Abandon.DésarchiverAbandonUseCase>({
        type: 'Lauréat.Abandon.UseCase.DésarchiverAbandon',
        data: {
          identifiantProjetValue: this.lauréatWorld.identifiantProjet.formatter(),
          dateDésarchivageValue: fixture.désarchivéLe,
          identifiantUtilisateurValue: fixture.désarchivéPar,
          rôleUtilisateurValue: rôle,
        },
      });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(`le porteur demande l'abandon pour le projet lauréat`, async function (this: PotentielWorld) {
  try {
    await demanderAbandon(this, {});
  } catch (error) {
    this.error = error as Error;
  }
});

Quand(
  `le porteur demande à nouveau l'abandon pour le projet lauréat`,
  async function (this: PotentielWorld) {
    try {
      const demandéLe = faker.date
        .between({
          from: new Date(this.lauréatWorld.abandonWorld.demanderAbandonFixture.demandéLe),
          to: new Date(),
        })
        .toISOString() as DateTime.RawType;
      this.lauréatWorld.abandonWorld.réinitialiserEnDemande();
      await demanderAbandon(this, { demandéLe });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  `le porteur demande l'abandon pour le projet lauréat en signalant un PPA`,
  async function (this: PotentielWorld) {
    try {
      await demanderAbandon(this, { estPPA: true });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  `le porteur annule la demande d'abandon pour le projet lauréat`,
  async function (this: PotentielWorld) {
    try {
      await annulerDemandeAbandon(this, {});
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  /(.*) rejette la demande d'abandon du projet lauréat/,
  async function (this: PotentielWorld, rôleUtilisateur: string) {
    try {
      const rôle = rôleUtilisateur.toLowerCase() === 'la dreal' ? Role.dreal.nom : Role.dgec.nom;
      await rejeterAbandon(this, { rôle });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  /(.*) accorde la demande d'abandon pour le projet lauréat/,
  async function (this: PotentielWorld, rôleUtilisateur: string) {
    try {
      const rôle = rôleUtilisateur.toLowerCase() === 'la dreal' ? Role.dreal.nom : Role.dgec.nom;
      let accordéLe: string | undefined;
      if (this.lauréatWorld.abandonWorld.demanderAbandonFixture.recandidature) {
        accordéLe = faker.date.soon().toISOString();
        this.lauréatWorld.abandonWorld.demanderPreuveCandidatureAbandonFixture.créer({
          identifiantProjet:
            this.lauréatWorld.abandonWorld.demanderAbandonFixture.identifiantProjet,
          demandéeLe: accordéLe,
        });
      }
      await accorderAbandon(this, {
        rôle,
        ...(accordéLe && { accordéLe }),
      });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  "la {dreal-dgec} accorde la mainlevée des garanties financières avec l'abandon",
  async function (this: PotentielWorld, rôle: 'dreal' | 'dgec') {
    try {
      await accorderAbandon(this, {
        rôle,
        accorderMainlevéeGarantiesFinancières: true,
      });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  "la dgec accorde la demande d'abandon avec annulation du signalement PPA pour le projet lauréat",
  async function (this: PotentielWorld) {
    try {
      await accorderAbandon(this, { PPAAnnulé: true, rôle: Role.dgec.nom });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  "la dgec accorde la demande d'abandon avec signalement de PPA pour le projet lauréat",
  async function (this: PotentielWorld) {
    try {
      await accorderAbandon(this, { PPASignalé: true, rôle: 'dgec' });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  /(.*) demande une confirmation de la demande d'abandon pour le projet lauréat/,
  async function (this: PotentielWorld, rôleUtilisateur: string) {
    try {
      const rôle = rôleUtilisateur.toLowerCase() === 'la dreal' ? Role.dreal.nom : Role.dgec.nom;
      await demanderConfirmationAbandon(this, { rôle });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  `le porteur confirme sa demande d'abandon pour le projet lauréat`,
  async function (this: PotentielWorld) {
    try {
      await confirmerAbandon(this, {
        confirméePar: this.utilisateurWorld.porteurFixture.email,
      });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  /(.*) passe la demande d'abandon du projet lauréat en instruction/,
  async function (this: PotentielWorld, rôleUtilisateur: string) {
    try {
      const rôle = rôleUtilisateur.toLowerCase() === 'la dreal' ? Role.dreal.nom : Role.dgec.nom;

      if (rôleUtilisateur === 'un nouvel utilisateur dgec') {
        this.utilisateurWorld.dgecFixture.créer();
      }

      await passerDemandeAbandonEnInstruction(this, { rôle });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  `le porteur transmet le projet {lauréat-éliminé} {string} comme preuve de recandidature suite à l'abandon du projet`,
  async function (
    this: PotentielWorld,
    statutProjet: 'lauréat' | 'éliminé',
    nomPreuveRecandidature: string,
  ) {
    try {
      const { identifiantProjet: identifiantProjetPreuveRecandidature } =
        statutProjet === 'lauréat'
          ? this.lauréatWorld.rechercherLauréatFixture(nomPreuveRecandidature)
          : this.éliminéWorld.rechercherÉliminéFixture(nomPreuveRecandidature);

      await transmettrePreuveRecandidature(this, {
        preuveRecandidature: identifiantProjetPreuveRecandidature.formatter(),
      });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  /le DGEC validateur demande au porteur du projet de transmettre une preuve de recandidature(.*)/,
  async function (this: PotentielWorld, dateLimite: string) {
    try {
      await demanderPreuveRecandidature(this, {
        identifiantProjet: this.lauréatWorld.abandonWorld.demanderAbandonFixture.identifiantProjet,
        demandéeLe: dateLimite.includes('01/07/2025')
          ? new Date('2025-07-01').toISOString()
          : new Date().toISOString(),
      });
    } catch (error) {
      this.error = error as Error;
    }
  },
);
