import type { Lauréat } from '@potentiel-domain/projet';

import type { TimelineItemProps } from '@/components/organisms/timeline';

export const mapToAbandonArchivéTimelineItemProps = (
  event: Lauréat.Abandon.AbandonArchivéEvent,
): TimelineItemProps => {
  const { archivéLe, archivéPar } = event.payload;

  return {
    date: archivéLe,
    title: "Demande d'abandon archivée",
    actor: archivéPar,
  };
};
