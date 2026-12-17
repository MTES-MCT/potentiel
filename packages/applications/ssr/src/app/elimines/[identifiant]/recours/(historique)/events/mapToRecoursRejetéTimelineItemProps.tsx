import { Éliminé } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import type { TimelineItemProps } from '@/components/organisms/timeline';

export const mapToRecoursRejetéTimelineItemProps = (
  event: Éliminé.Recours.RecoursRejetéEvent,
): TimelineItemProps => {
  const {
    rejetéLe,
    rejetéPar,
    réponseSignée: { format },
    identifiantProjet,
  } = event.payload;

  return {
    date: rejetéLe,
    title: 'Demande de recours rejetée',
    actor: rejetéPar,
    file: {
      document: Éliminé.Recours.DocumentRecours.recoursRejeté({
        identifiantProjet,
        rejetéLe,
        réponseSignée: {
          format,
        },
      }),
      label: 'Télécharger la réponse signée',
      ariaLabel: `Télécharger la réponse du signée du recours rejeté le ${formatDateToText({ date: rejetéLe, formatLong: true })}`,
    },
  };
};
