import { faker } from '@faker-js/faker';

import type { Période } from '@potentiel-domain/periode';
import { IdentifiantProjet } from '@potentiel-domain/projet';

import type { PotentielWorld } from '../potentiel.world.js';

export async function mockRécupérerCandidaturesÀImporter(
  this: PotentielWorld,
  _: Parameters<Période.RécupérerCandidaturesÀImporterPort>[0],
): ReturnType<Période.RécupérerCandidaturesÀImporterPort> {
  return {
    dossiers: this.périodeWorld.importerPériodeFixture.candidats.map((candidat) => ({
      dépôt: candidat.dépôt,
      détails: Object.fromEntries(
        Object.entries(candidat.dépôt).map(([key, value]) => [key, String(value)]),
      ),
      numéroDN: Number(IdentifiantProjet.convertirEnValueType(candidat.identifiant).numéroCRE),
      fichiers: { garantiesFinancières: [] },
    })),
    démarcheId: String(faker.number.int()),
  };
}
