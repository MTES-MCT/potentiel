import type { DateTime } from '@potentiel-domain/common';
import type { Lauréat } from '@potentiel-domain/projet';

type estCompletDossierRaccordementProps = {
  demandeComplèteRaccordement: {
    dateQualification?: DateTime.RawType;
    accuséRéception?: { format: string };
  };
  propositionTechniqueEtFinancière?: Lauréat.Raccordement.DocumentRaccordementSubEntity;
  conventionDeRaccordement?: Lauréat.Raccordement.DocumentRaccordementSubEntity;
  conventionDeRaccordementDirecte?: Lauréat.Raccordement.DocumentRaccordementSubEntity;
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
