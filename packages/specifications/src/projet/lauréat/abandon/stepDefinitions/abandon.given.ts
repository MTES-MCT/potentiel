import { Given as EtantDonné } from '@cucumber/cucumber';
import { faker } from '@faker-js/faker';
import { match } from 'ts-pattern';

import { DateTime } from '@potentiel-domain/common';
import type { Lauréat } from '@potentiel-domain/projet';
import { publish } from '@potentiel-infrastructure/pg-event-sourcing';

import { importerCandidature } from '../../../../candidature/stepDefinitions/candidature.given.js';
import type { PotentielWorld } from '../../../../potentiel.world.js';
import { notifierLauréat } from '../../stepDefinitions/lauréat.given.js';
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

type StatutDemandeAbandon =
  | 'en cours'
  | 'archivée'
  | 'accordée'
  | 'rejetée'
  | 'annulée'
  | 'en instruction'
  | 'à confirmer'
  | 'confirmée';

EtantDonné(
  /une (nouvelle )?demande d'abandon (en cours|archivée|accordée|rejetée|annulée|en instruction|à confirmer|confirmée) (avec signalement de PPA )?pour le projet lauréat/,
  async function (
    this: PotentielWorld,
    nouvelle: string,
    statut: StatutDemandeAbandon,
    variante: 'avec signalement de PPA ' | undefined,
  ) {
    const fixtureProps: Parameters<typeof demanderAbandon>[1] = {
      estPPA: variante === 'avec signalement de PPA ',
    };
    if (nouvelle) {
      fixtureProps.demandéLe = faker.date
        .between({
          from: new Date(this.lauréatWorld.abandonWorld.demanderAbandonFixture.demandéLe),
          to: new Date(),
        })
        .toISOString() as DateTime.RawType;
      this.lauréatWorld.abandonWorld.réinitialiserEnDemande();
    }

    await demanderAbandon(this, fixtureProps);
    await match(statut)
      .with('en cours', () => Promise.resolve())
      .with('archivée', () => archiverDemandeAbandon(this, { rôle: 'dgec' }))
      .with('accordée', () => accorderAbandon(this, { rôle: 'dgec' }))
      .with('rejetée', () => rejeterAbandon(this, { rôle: 'dgec' }))
      .with('annulée', () => annulerDemandeAbandon(this, {}))
      .with('en instruction', () => passerDemandeAbandonEnInstruction(this, { rôle: 'dgec' }))
      .with('à confirmer', () => demanderConfirmationAbandon(this, { rôle: 'dgec' }))
      .with('confirmée', async () => {
        await demanderConfirmationAbandon(this, { rôle: 'dgec' });
        await confirmerAbandon(this, {});
      })
      .exhaustive();
  },
);

EtantDonné(
  /une demande d'abandon (en cours|archivée|accordée|rejetée|annulée|en instruction|à confirmer|confirmée) avec recandidature (avec preuve transmise )?pour le projet lauréat/,
  async function (
    this: PotentielWorld,
    statut: StatutDemandeAbandon,
    preuveTransmise: string | undefined,
  ) {
    const identifiantProjet = this.lauréatWorld.identifiantProjet.formatter();

    const { raison, demandéLe, demandéPar, recandidature } =
      this.lauréatWorld.abandonWorld.demanderAbandonFixture.créer({
        identifiantProjet,
        recandidature: true,
        // La date de demande d'abandon avec recandidature est forcément antérieure au 31/03/2025
        demandéLe: faker.date
          .between({
            from: '2025-01-01',
            to: '2025-03-31',
          })
          .toISOString(),
        demandéPar: this.utilisateurWorld.porteurFixture.email,
      });

    // Comme il est désormais impossible de demander un abandon avec recandidature,
    // il faut publier manuellement l'event V1 afin de recréer le cas pour les use case accorder, rejeter et preuve de recandidature
    const event: Lauréat.Abandon.AbandonDemandéEventV1 = {
      type: 'AbandonDemandé-V1',
      payload: {
        identifiantProjet,
        demandéLe: DateTime.convertirEnValueType(demandéLe).formatter(),
        demandéPar,
        raison,
        recandidature,
      },
    };
    await publish(`abandon|${identifiantProjet}`, event);
    await match(statut)
      .with('en cours', () => Promise.resolve())
      .with('archivée', () => archiverDemandeAbandon(this, { rôle: 'dgec' }))
      .with('accordée', async () => {
        await accorderAbandon(this, {
          rôle: 'dgec',
          accordéLe: faker.date.between({ from: demandéLe, to: '2025-06-30' }).toISOString(),
        });
        await demanderPreuveRecandidature(this, { identifiantProjet });
      })
      .with('rejetée', () => rejeterAbandon(this, { rôle: 'dgec' }))
      .with('annulée', () => annulerDemandeAbandon(this, {}))
      .with('en instruction', () => passerDemandeAbandonEnInstruction(this, { rôle: 'dgec' }))
      .with('à confirmer', () => demanderConfirmationAbandon(this, { rôle: 'dgec' }))
      .with('confirmée', () => Promise.resolve())
      .exhaustive();

    if (preuveTransmise) {
      await importerCandidature.call(this, { statut: 'classé' });
      await notifierLauréat.call(this, new Date('2024-01-01').toISOString());
      await transmettrePreuveRecandidature(this, {
        preuveRecandidature: this.candidatureWorld.importerCandidature.identifiantProjet,
      });
    }
  },
);
