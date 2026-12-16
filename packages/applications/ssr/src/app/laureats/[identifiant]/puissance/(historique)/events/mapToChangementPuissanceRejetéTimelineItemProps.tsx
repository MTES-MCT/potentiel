import { Lauréat } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import type { TimelineItemProps } from '@/components/organisms/timeline';

export const mapToChangementPuissanceRejetéTimelineItemProps = (
  event: Lauréat.Puissance.ChangementPuissanceRejetéEvent,
): TimelineItemProps => {
  const { rejetéLe, rejetéPar, estUneDécisionDEtat } = event.payload;

  return {
    date: rejetéLe,
    title: 'Demande de changement de puissance rejetée',
    actor: rejetéPar,
    file: {
      document: Lauréat.Puissance.DocumentPuissance.changementRejeté(event.payload),
      label: 'Télécharger la réponse signée',
      ariaLabel: `Télécharger la réponse signée de la demande de changement de puissance rejetée le ${formatDateToText({ date: rejetéLe, formatLong: true })}`,
    },
    details: (
      <div className="flex flex-col gap-2">
        <div>
          Fait suite à une décision de l'État :{' '}
          <span className="font-semibold">{estUneDécisionDEtat ? 'Oui' : 'Non'}</span>
        </div>
      </div>
    ),
  };
};
