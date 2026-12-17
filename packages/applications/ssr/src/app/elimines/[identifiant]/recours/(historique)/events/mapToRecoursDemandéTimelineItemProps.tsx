import { Routes } from '@potentiel-applications/routes';
import { Éliminé } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import type { TimelineItemProps } from '@/components/organisms/timeline';

export const mapToRecoursDemandéTimelineItemProps = (
  event: Éliminé.Recours.RecoursDemandéEvent,
  permissionConsulterChangement: boolean,
): TimelineItemProps => {
  const {
    demandéLe,
    demandéPar,
    identifiantProjet,
    pièceJustificative: { format },
  } = event.payload;

  return {
    date: demandéLe,
    title: 'Demande de recours déposée',
    actor: demandéPar,
    file: {
      document: Éliminé.Recours.DocumentRecours.pièceJustificative({
        identifiantProjet,
        demandéLe,
        pièceJustificative: {
          format,
        },
      }),
      ariaLabel: `Télécharger le document joint à la demande de recours en date du ${formatDateToText({ date: demandéLe, formatLong: true })}`,
    },
    link: permissionConsulterChangement
      ? {
          label: 'Détail de la demande',
          ariaLabel: `Détail du recours déposé le ${formatDateToText({ date: demandéLe, formatLong: true })}`,
          url: Routes.Recours.détail(identifiantProjet, demandéLe),
        }
      : undefined,
  };
};
