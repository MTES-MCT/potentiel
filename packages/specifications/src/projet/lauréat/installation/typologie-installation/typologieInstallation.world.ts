import { Candidature, type Lauréat } from '@potentiel-domain/projet';

import type { InstallationWorld } from '../installation.world.js';
import { ModifierTypologieInstallationFixture } from './fixture/modifierTypologieInstallation.fixture.js';

export class TypologieInstallationWorld {
  #modifierTypologieInstallationFixture: ModifierTypologieInstallationFixture;
  get modifierTypologieInstallationFixture() {
    return this.#modifierTypologieInstallationFixture;
  }

  constructor(public readonly installationWorld: InstallationWorld) {
    this.#modifierTypologieInstallationFixture = new ModifierTypologieInstallationFixture(
      installationWorld.lauréatWorld,
    );
  }

  mapToExpected(): Lauréat.Installation.ConsulterInstallationReadModel['typologieInstallation'] {
    const typologieInstallation = this.#modifierTypologieInstallationFixture.aÉtéCréé
      ? this.#modifierTypologieInstallationFixture.typologieInstallation
      : this.installationWorld.lauréatWorld.candidatureWorld.importerCandidature.dépôtValue
          .typologieInstallation;

    return typologieInstallation.map(Candidature.TypologieInstallation.convertirEnValueType);
  }
}
