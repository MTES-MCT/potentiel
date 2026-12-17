import { Lauréat } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import type { TimelineItemProps } from '@/components/organisms/timeline';
import { getMotifDemandeDélaiLabel } from '../../_helpers/getMotifDemandeDélaiLabel';

export const mapToDemandeDélaiCorrigéeTimelineItemProps = (
  event: Lauréat.Délai.DemandeDélaiCorrigéeEvent | Lauréat.Délai.DemandeDélaiCorrigéeEventV1,
): TimelineItemProps => {
  const {
    identifiantProjet,
    dateDemande,
    corrigéeLe,
    corrigéePar,
    pièceJustificative,
    nombreDeMois,
    raison,
  } = event.payload;

  const motif = getMotifDemandeDélaiLabel(
    event.type === 'DemandeDélaiCorrigée-V1'
      ? Lauréat.Délai.MotifDemandeDélai.prolongationDélaiAchèvement.formatter()
      : event.payload.motifDemande,
  );

  return {
    date: corrigéeLe,
    title: 'Demande de délai corrigée',
    actor: corrigéePar,
    file: pièceJustificative && {
      document: Lauréat.Délai.DocumentDélai.pièceJustificative({
        identifiantProjet,
        demandéLe: dateDemande,
        pièceJustificative,
      }),
      ariaLabel: `Télécharger le document joint à la demande de délai corrigée le ${formatDateToText({ date: corrigéeLe, formatLong: true })}`,
    },
    details: (
      <div className="flex flex-col gap-2">
        <div>
          Durée : <span className="font-semibold">{nombreDeMois} mois</span>
        </div>
        <div>
          Motif de la demande : <span className="font-semibold">{motif.toLowerCase()}</span>
        </div>
      </div>
    ),
    reason: raison,
  };
};
