import type { AppelOffre } from '@potentiel-domain/appel-offre';
import type { DateTime } from '@potentiel-domain/common';
import type { Éliminé } from '@potentiel-domain/projet';

import { withFilters } from '../_helpers/withFilters.js';
import { encodeParameter } from '../encodeParameter.js';

type ListerFilters = {
  statut?: Array<Éliminé.Recours.StatutRecours.RawType>;
  cycle?: Array<AppelOffre.Cycle>;
  technologie?: Array<AppelOffre.Technologie>;
};

export const lister = withFilters<ListerFilters>(`/recours`);

export const détail = (identifiantProjet: string, demandéLe: string) =>
  `/elimines/${encodeParameter(identifiantProjet)}/recours/${demandéLe}`;

export const détailPourRedirection = (identifiantProjet: string) =>
  `/elimines/${encodeParameter(identifiantProjet)}/recours`;

export const demander = (identifiantProjet: string) =>
  `/elimines/${encodeParameter(identifiantProjet)}/recours/demander`;

export const téléchargerModèleRéponse = (identifiantProjet: string, date: DateTime.RawType) =>
  `/elimines/${encodeParameter(identifiantProjet)}/recours/${date}/modele-reponse`;
