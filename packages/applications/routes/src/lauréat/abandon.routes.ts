import type { AppelOffre } from '@potentiel-domain/appel-offre';
import type { Lauréat } from '@potentiel-domain/projet';

import { withFilters } from '../_helpers/withFilters.js';
import { encodeParameter } from '../encodeParameter.js';

type ListerFilters = {
  statut?: Array<Lauréat.Abandon.StatutAbandon.RawType>;
  autorite?: Lauréat.Abandon.AutoritéCompétente.RawType;
  cycle?: Array<AppelOffre.Cycle>;
  technologie?: Array<AppelOffre.Technologie>;
};

export const lister = withFilters<ListerFilters>(`/laureats/changements/abandon`);

export const détail = (identifiantProjet: string, demandéLe: string) =>
  `/laureats/${encodeParameter(identifiantProjet)}/abandon/${demandéLe}`;

export const demander = (identifiantProjet: string) =>
  `/laureats/${encodeParameter(identifiantProjet)}/abandon/demander`;

type TéléchargerModèleRéponseProps = {
  identifiantProjet: string;
  accorderMainlevéeGarantiesFinancières?: true;
};
export const téléchargerModèleRéponse = ({
  identifiantProjet,
  accorderMainlevéeGarantiesFinancières,
}: TéléchargerModèleRéponseProps) =>
  `/laureats/${encodeParameter(identifiantProjet)}/abandon/modele-reponse${accorderMainlevéeGarantiesFinancières ? '?mainlevee=true' : ''}`;

export const détailRedirection = (identifiantProjet: string) =>
  `/laureats/${encodeParameter(identifiantProjet)}/abandon`;
