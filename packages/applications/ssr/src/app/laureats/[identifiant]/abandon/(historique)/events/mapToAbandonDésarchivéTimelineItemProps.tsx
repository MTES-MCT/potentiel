import type { Lauréat } from '@potentiel-domain/projet';

import type { TimelineItemProps } from '@/components/organisms/timeline';

export const mapToAbandonDésarchivéTimelineItemProps = (
  event: Lauréat.Abandon.AbandonDésarchivéEvent,
): TimelineItemProps => {
  const { désarchivéLe, désarchivéPar } = event.payload;

  return {
    date: désarchivéLe,
    title: "Demande d'abandon désarchivée",
    actor: désarchivéPar,
  };
};
