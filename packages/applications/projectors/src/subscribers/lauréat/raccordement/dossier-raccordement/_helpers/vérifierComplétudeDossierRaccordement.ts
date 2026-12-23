import type { Lauréat } from '@potentiel-domain/projet';

type VérifierComplétudeDossierRaccordementProps = Omit<
  Lauréat.Raccordement.DossierRaccordementEntity,
  'type' | 'estComplet'
>;

export const vérifierComplétudeDossierRaccordement = ({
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
