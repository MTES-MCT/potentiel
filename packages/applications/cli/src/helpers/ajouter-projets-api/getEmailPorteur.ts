import type { ScénarioProjet } from './getScénariosProjet.js';

export const getEmailPorteur = ({ numéroCRE }: Pick<ScénarioProjet, 'numéroCRE'>) =>
  `porteur.${numéroCRE.toLowerCase()}@example.com`;
