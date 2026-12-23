import type { IdentifiantProjet, Lauréat } from '@potentiel-domain/projet';
import { findProjection } from '@potentiel-infrastructure/pg-projection-read';
import { Option } from '@potentiel-libraries/monads';

export const getDossierRaccordement = async (
  identifiantProjet: IdentifiantProjet.RawType,
  référenceDossier: string,
) => {
  const dossier = await findProjection<Lauréat.Raccordement.DossierRaccordementEntity>(
    `dossier-raccordement|${identifiantProjet}#${référenceDossier}`,
  );

  if (Option.isNone(dossier)) {
    throw new Error(`Dossier de raccordement ${référenceDossier} non trouvé`);
  }

  return dossier;
};
