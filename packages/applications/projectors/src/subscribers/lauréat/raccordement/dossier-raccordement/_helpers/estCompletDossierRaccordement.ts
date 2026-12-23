import type { DateTime } from '@potentiel-domain/common';
import type { Lauréat } from '@potentiel-domain/projet';

type estCompletDossierRaccordementProps = {
  demandeComplèteRaccordement: {
    dateQualification?: DateTime.RawType;
    accuséRéception?: { format: string };
  };
  propositionTechniqueEtFinancière: Lauréat.Raccordement.DossierRaccordementEntity['propositionTechniqueEtFinancière'];
  conventionDeRaccordement: Lauréat.Raccordement.DossierRaccordementEntity['conventionDeRaccordement'];
  conventionDeRaccordementDirecte: Lauréat.Raccordement.DossierRaccordementEntity['conventionDeRaccordementDirecte'];
};

export const estCompletDossierRaccordement = ({
  demandeComplèteRaccordement,
  propositionTechniqueEtFinancière,
  conventionDeRaccordement,
  conventionDeRaccordementDirecte,
}: estCompletDossierRaccordementProps) =>
  !!(
    demandeComplèteRaccordement.dateQualification &&
    demandeComplèteRaccordement?.accuséRéception &&
    (conventionDeRaccordementDirecte ||
      (conventionDeRaccordement && propositionTechniqueEtFinancière))
  );
