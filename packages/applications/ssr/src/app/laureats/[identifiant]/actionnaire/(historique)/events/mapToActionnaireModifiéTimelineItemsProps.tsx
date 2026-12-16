import { Lauréat } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import type { TimelineItemProps } from '@/components/organisms/timeline';

export const mapToActionnaireModifiéTimelineItemProps = (
  event: Lauréat.Actionnaire.ActionnaireModifiéEvent,
): TimelineItemProps => {
  const { modifiéLe, modifiéPar, identifiantProjet, pièceJustificative, actionnaire, raison } =
    event.payload;

  return {
    date: modifiéLe,
    title: 'Actionnaire modifié',
    actor: modifiéPar,
    file: pièceJustificative && {
      document: Lauréat.Actionnaire.DocumentActionnaire.pièceJustificative({
        identifiantProjet,
        demandéLe: modifiéLe,
        pièceJustificative: {
          format: pièceJustificative.format,
        },
      }),
      ariaLabel: `Télécharger le document joint à la modification d'actionnaire enregistrée le ${formatDateToText({ date: modifiéLe, formatLong: true })}`,
    },
    details: (
      <div className="flex flex-col gap-2">
        <div>
          Nouvel actionnaire : <span className="font-semibold">{actionnaire}</span>
        </div>
      </div>
    ),
    reason: raison,
  };
};
