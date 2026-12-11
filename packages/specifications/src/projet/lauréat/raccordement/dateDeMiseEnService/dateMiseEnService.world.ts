import type { RaccordementWorld } from '../raccordement.world.js';
import {
  type ModifierDateDeMiseEnService,
  ModifierDateMiseEnServiceFixture,
} from './fixtures/modifierDateDeMiseEnService.fixture.js';
import {
  type TransmettreDateDeMiseEnService,
  TransmettreDateMiseEnServiceFixture,
} from './fixtures/transmettreDateDeMiseEnService.fixture.js';

export class DateMiseEnServiceWorld {
  readonly transmettreFixture: TransmettreDateMiseEnServiceFixture;
  readonly modifierFixture: ModifierDateMiseEnServiceFixture;

  constructor(public raccordementWorld: RaccordementWorld) {
    this.transmettreFixture = new TransmettreDateMiseEnServiceFixture(raccordementWorld);
    this.modifierFixture = new ModifierDateMiseEnServiceFixture(raccordementWorld);
  }

  mapToExpected() {
    return this.modifierFixture.mapToExpected() ?? this.transmettreFixture.mapToExpected();
  }

  mapExempleToFixtureValues(exemple: Record<string, string>) {
    const values: Partial<TransmettreDateDeMiseEnService & ModifierDateDeMiseEnService> = {};
    const référenceDossier = exemple['La référence du dossier de raccordement'];
    const dateMiseEnService = exemple['La date de mise en service'];
    if (référenceDossier) {
      values.référenceDossier = référenceDossier;
    }
    if (dateMiseEnService) {
      values.dateMiseEnService = new Date(dateMiseEnService).toISOString();
    }
    return values;
  }
}
