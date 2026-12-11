import Badge from '@codegouvfr/react-dsfr/Badge';

import type { Période } from '@potentiel-domain/periode';

import { getStatutPériodeLabel } from '../_helpers/getStatutPériodeLabel';

type BadgeStatutPériodeProps = {
  statut: Période.StatutPériode.RawType;
  estPartiellementNotifiée: boolean;
};

export const BadgeStatutPériode = ({
  estPartiellementNotifiée,
  statut,
}: BadgeStatutPériodeProps) => (
  <Badge
    severity={estPartiellementNotifiée ? 'warning' : statut === 'notifiée' ? 'success' : 'info'}
  >
    {estPartiellementNotifiée ? 'Partiellement Notifiée' : getStatutPériodeLabel(statut)}
  </Badge>
);
