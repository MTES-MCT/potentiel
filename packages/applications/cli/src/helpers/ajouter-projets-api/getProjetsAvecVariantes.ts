import type { ScénarioProjet } from './getScénariosProjet.js';

const NOMBRE_DE_VARIANTES = 10;

export type ProjetJeuDeTest = Omit<ScénarioProjet, 'raccordements'> & {
  raccordements: Array<
    Omit<ScénarioProjet['raccordements'][number], 'préfixeRéférence'> & { référence: string }
  >;
};

type GetProjetsAvecVariantesProps = {
  scénarios: Array<ScénarioProjet>;
};

/** Duplique chaque scénario, en changeant uniquement l'identifiant, le numéro CRE et les références de raccordement */
export const getProjetsAvecVariantes = ({
  scénarios,
}: GetProjetsAvecVariantesProps): Array<ProjetJeuDeTest> => {
  const projets: Array<ProjetJeuDeTest> = [];
  let numéroDossier = 0;

  // SDO-RP-2024 => SDO-RP-2024-000001
  const getRéférenceDossier = (préfixe: string) => {
    numéroDossier++;
    return `${préfixe}-${numéroDossier.toString().padStart(6, '0')}`;
  };

  // Les projets sont triés par variante, pour que chaque lot traité contienne tous les scénarios
  for (let variante = 1; variante <= NOMBRE_DE_VARIANTES; variante++) {
    for (const scénario of scénarios) {
      projets.push({
        ...scénario,
        identifiantProjet: `${scénario.identifiantProjet}-${variante}`,
        numéroCRE: `${scénario.numéroCRE}-${variante}`,
        raccordements: scénario.raccordements.map(({ préfixeRéférence, ...raccordement }) => ({
          ...raccordement,
          référence: getRéférenceDossier(préfixeRéférence),
        })),
      });
    }
  }

  return projets;
};
