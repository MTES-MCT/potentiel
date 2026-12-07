import { ImporterDemandeComplèteRaccordementFixture } from './fixtures/importerDemandeComplèteDeRaccordement.fixture.js';
import { ModifierDemandeComplèteRaccordementFixture } from './fixtures/modifierDemandeComplèteDeRaccordement.fixture.js';
import { TransmettreDemandeComplèteRaccordementFixture } from './fixtures/transmettreDemandeComplèteDeRaccordement.fixture.js';

export class DemandeComplèteRaccordementWorld {
  readonly transmettreFixture = new TransmettreDemandeComplèteRaccordementFixture();
  readonly modifierFixture = new ModifierDemandeComplèteRaccordementFixture();
  readonly importerFixture = new ImporterDemandeComplèteRaccordementFixture();

  mapToExpected(nouvelleRéférenceDossier: string | undefined) {
    return (
      this.modifierFixture.mapToExpected(nouvelleRéférenceDossier) ??
      this.transmettreFixture.mapToExpected(nouvelleRéférenceDossier) ??
      this.importerFixture.mapToExpected(nouvelleRéférenceDossier)
    );
  }
}
