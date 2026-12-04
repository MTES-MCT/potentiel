import type { IdentifiantProjet, Lauréat } from '@potentiel-domain/projet';
import { Option } from '@potentiel-libraries/monads';

import type { LauréatWorld } from '../lauréat.world.js';
import { DispositifDeStockageWorld } from './dispositif-de-stockage/dispositifDeStockage.world.js';
import { InstallateurWorld } from './installateur/installateur.world.js';
import { TypologieInstallationWorld } from './typologie-installation/typologieInstallation.world.js';

export class InstallationWorld {
  #installateurWorld!: InstallateurWorld;
  get installateurWorld() {
    return this.#installateurWorld;
  }

  #typologieInstallationWorld!: TypologieInstallationWorld;
  get typologieInstallationWorld() {
    return this.#typologieInstallationWorld;
  }

  #dispositifDeStockageWorld!: DispositifDeStockageWorld;
  get dispositifDeStockageWorld() {
    return this.#dispositifDeStockageWorld;
  }

  constructor(public readonly lauréatWorld: LauréatWorld) {
    // Subworlds
    this.#installateurWorld = new InstallateurWorld(this);
    this.#typologieInstallationWorld = new TypologieInstallationWorld(this);
    this.#dispositifDeStockageWorld = new DispositifDeStockageWorld(this);
  }

  mapToExpected(identifiantProjet: IdentifiantProjet.ValueType) {
    const { installateur, typologieInstallation, dispositifDeStockage } =
      this.lauréatWorld.candidatureWorld.importerCandidature.dépôtValue;

    if (!installateur && !typologieInstallation && !dispositifDeStockage) {
      return Option.none;
    }

    const expected: Lauréat.Installation.ConsulterInstallationReadModel = {
      identifiantProjet,
      installateur: this.#installateurWorld.mapToExpected(),
      typologieInstallation: this.#typologieInstallationWorld.mapToExpected(),
      dispositifDeStockage: this.#dispositifDeStockageWorld.mapToExpected(),
    };

    return expected;
  }
}
