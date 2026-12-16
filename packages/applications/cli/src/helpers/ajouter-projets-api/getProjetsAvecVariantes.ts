import type { ScénarioProjet } from './getScénariosProjet.js';

const NOMBRE_DE_VARIANTES = 10;

type GetProjetsAvecVariantesProps = {
  scénarios: Array<ScénarioProjet>;
};

/** Duplique chaque scénario, en changeant uniquement l'identifiant, le numéro CRE et les références de raccordement */
export const getProjetsAvecVariantes = ({
  scénarios,
}: GetProjetsAvecVariantesProps): Array<ScénarioProjet> => {
  const projets: Array<ScénarioProjet> = [];

  for (const scénario of scénarios) {
    for (let variante = 1; variante <= NOMBRE_DE_VARIANTES; variante++) {
      projets.push({
        ...scénario,
        identifiantProjet: `${scénario.identifiantProjet}-${variante}`,
        numéroCRE: `${scénario.numéroCRE}-${variante}`,
        raccordements: scénario.raccordements.map((raccordement) => ({
          ...raccordement,
          // BDX-RP-2024-000001 => BDX-RP-2024-000001-2
          référence: `${raccordement.référence}-${variante}`,
        })),
      });
    }
  }

  return projets;
};
