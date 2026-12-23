import type { Lauréat } from '@potentiel-domain/projet';

type VérifierComplétudeDossierRaccordementProps = {
  demandeComplèteRaccordement: Lauréat.Raccordement.DossierRaccordementEntity['demandeComplèteRaccordement'];
  propositionTechniqueEtFinancière: Lauréat.Raccordement.DossierRaccordementEntity['propositionTechniqueEtFinancière'];
  conventionDeRaccordement: Lauréat.Raccordement.DossierRaccordementEntity['conventionDeRaccordement'];
  conventionDeRaccordementDirecte: Lauréat.Raccordement.DossierRaccordementEntity['conventionDeRaccordementDirecte'];
};

export const estCompletDossierRaccordement = ({
  demandeComplèteRaccordement,
  propositionTechniqueEtFinancière,
  conventionDeRaccordement,
  conventionDeRaccordementDirecte,
}: VérifierComplétudeDossierRaccordementProps) =>
  !!(
    demandeComplèteRaccordement?.accuséRéception &&
    (conventionDeRaccordementDirecte ||
      (conventionDeRaccordement && propositionTechniqueEtFinancière))
  );
