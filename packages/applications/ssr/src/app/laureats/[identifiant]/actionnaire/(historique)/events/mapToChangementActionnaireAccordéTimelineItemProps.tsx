import { Lauréat } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import type { TimelineItemProps } from '@/components/organisms/timeline';

export const mapToChangementActionnaireAccordéTimelineItemProps = (
  event: Lauréat.Actionnaire.ChangementActionnaireAccordéEvent,
): TimelineItemProps => {
  const {
    accordéLe,
    accordéPar,
    identifiantProjet,
    réponseSignée: { format },
    nouvelActionnaire,
  } = event.payload;

  return {
    date: accordéLe,
    title: "Demande de changement d'actionnaire accordée",
    actor: accordéPar,
    file: {
      document: Lauréat.Actionnaire.DocumentActionnaire.changementAccordé({
        identifiantProjet,
        accordéLe,
        réponseSignée: {
          format,
        },
      }),
      label: 'Télécharger la réponse signée',
      ariaLabel: `Télécharger la réponse signée de la demande de changement d'actionnaire accordée le ${formatDateToText({ date: accordéLe, formatLong: true })}`,
    },
    details: (
      <div className="flex flex-col gap-2">
        <div>
          Nouvel actionnaire : <span className="font-semibold">{nouvelActionnaire}</span>
        </div>
      </div>
    ),
  };
};
