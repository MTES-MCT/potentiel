import { Lauréat } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import type { TimelineItemProps } from '@/components/organisms/timeline';

export const mapToNomProjetModifiéTimelineItemProps = (
  event: Lauréat.NomProjetModifiéEvent,
): TimelineItemProps => {
  const {
    identifiantProjet,
    nomProjet,
    modifiéLe,
    modifiéPar,
    raison,
    pièceJustificative,
    ancienNomProjet,
  } = event.payload;

  return {
    date: modifiéLe,
    title: 'Nom du projet modifié',
    actor: modifiéPar,
    file: pièceJustificative && {
      document: Lauréat.DocumentNomProjet.pièceJustificative({
        identifiantProjet,
        enregistréLe: modifiéLe,
        pièceJustificative,
      }),
      ariaLabel: `Télécharger le document joint au changement de nom enregistré le ${formatDateToText({ date: modifiéLe, formatLong: true })}`,
    },
    details: (
      <div className="flex flex-col gap-2">
        <div>
          Nouveau nom : <span className="font-semibold">{nomProjet}</span>
        </div>
        <div>
          Ancien nom : <span className="font-semibold">{ancienNomProjet}</span>
        </div>
      </div>
    ),
    reason: raison,
  };
};
