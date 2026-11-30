import type { Lauréat } from '@potentiel-domain/projet';

import { withFilters } from '../_helpers/withFilters.js';
import { encodeParameter } from '../encodeParameter.js';

type ListerFilters = {
  statut?: Array<Lauréat.Abandon.StatutAbandon.RawType>;
  autorite?: Lauréat.Abandon.AutoritéCompétente.RawType;
};

export const lister = withFilters<ListerFilters>(`/laureats/changements/abandon`);

export const détail = (identifiantProjet: string, demandéLe: string) =>
  `/laureats/${encodeParameter(identifiantProjet)}/abandon/${demandéLe}`;

export const demander = (identifiantProjet: string) =>
  `/laureats/${encodeParameter(identifiantProjet)}/abandon/demander`;

type TéléchargerModèleRéponseProps = {
  identifiantProjet: string;
} & (
  | {
      status: Extract<Lauréat.Abandon.StatutAbandon.RawType, 'accordé'>;
      accorderMainlevéeGarantiesFinancières?: true;
    }
  | {
      status: Extract<Lauréat.Abandon.StatutAbandon.RawType, 'confirmation-demandée'>;
    }
);
export const téléchargerModèleRéponse = (props: TéléchargerModèleRéponseProps) => {
  const url = `/laureats/${encodeParameter(props.identifiantProjet)}/abandon/modele-reponse?status=${props.status}`;

  if (props.status === 'confirmation-demandée') {
    return url;
  }
  return `${url}${props.accorderMainlevéeGarantiesFinancières ? '&mainlevee=true' : ''}`;
};

export const détailRedirection = (identifiantProjet: string) =>
  `/laureats/${encodeParameter(identifiantProjet)}/abandon`;
