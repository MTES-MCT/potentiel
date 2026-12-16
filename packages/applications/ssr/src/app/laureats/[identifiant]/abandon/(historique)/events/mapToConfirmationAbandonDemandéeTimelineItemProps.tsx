import { Lauréat } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import type { TimelineItemProps } from '@/components/organisms/timeline';

export const mapToConfirmationAbandonDemandéeTimelineItemProps = (
  event: Lauréat.Abandon.ConfirmationAbandonDemandéeEvent,
): TimelineItemProps => {
  const { confirmationDemandéeLe, confirmationDemandéePar } = event.payload;

  return {
    date: confirmationDemandéeLe,
    title: "Confirmation demandée pour la demande d'abandon",
    actor: confirmationDemandéePar,
    file: {
      document: Lauréat.Abandon.DocumentAbandon.abandonAConfirmer(event.payload),
      label: 'Télécharger la demande de confirmation',
      ariaLabel: `Télécharger la demande de confirmation d'abandon du ${formatDateToText({ date: confirmationDemandéeLe, formatLong: true })}`,
    },
  };
};
