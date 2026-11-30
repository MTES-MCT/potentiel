import type { Lauréat } from '@potentiel-domain/projet';
import type { UserFiltersType } from '@potentiel-domain/utilisateur';

import { withFilters } from '../_helpers/withFilters.js';
import { encodeParameter } from '../encodeParameter.js';

type ListerFilters = {
  statut?: Array<Lauréat.Abandon.StatutAbandon.RawType>;
  autorite?: Lauréat.Abandon.AutoritéCompétente.RawType;
  cycle?: UserFiltersType['cycle'];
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
