import { Lauréat } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import type { TimelineItemProps } from '@/components/organisms/timeline';

export const mapToInstallateurModifiéTimelineItemsProps = (
  event: Lauréat.Installation.InstallateurModifiéEvent,
): TimelineItemProps => {
  const { modifiéLe, modifiéPar, installateur, raison, pièceJustificative, identifiantProjet } =
    event.payload;

  return {
    date: modifiéLe,
    title: 'Installateur modifié',
    actor: modifiéPar,
    file: pièceJustificative && {
      document: Lauréat.Installation.DocumentInstallateur.pièceJustificative({
        identifiantProjet,
        enregistréLe: modifiéLe,
        pièceJustificative: {
          format: pièceJustificative.format,
        },
      }),
      ariaLabel: `Télécharger le document joint au changement d'installateur en date du ${formatDateToText({ date: modifiéLe, formatLong: true })}`,
    },
    details: (
      <div className="flex flex-col gap-2">
        <div>
          Nouvel installateur : <span className="font-semibold">{installateur}</span>
        </div>
      </div>
    ),
    reason: raison,
  };
};
