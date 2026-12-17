import { IdentifiantProjet } from '@potentiel-domain/projet';

import type { ScénarioProjet } from './getScénariosProjet.js';

export const getIdentifiantProjet = ({
  appelOffre,
  période,
  famille = '',
  numéroCRE,
}: ScénarioProjet) =>
  IdentifiantProjet.bind({ appelOffre, période, famille, numéroCRE }).formatter();
