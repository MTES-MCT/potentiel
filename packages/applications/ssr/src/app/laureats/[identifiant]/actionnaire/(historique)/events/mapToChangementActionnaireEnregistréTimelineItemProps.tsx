import { Routes } from '@potentiel-applications/routes';
import { Lauréat } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import type { TimelineItemProps } from '@/components/organisms/timeline';

export const mapToChangementActionnaireEnregistréTimelineItemProps = (
  event: Lauréat.Actionnaire.ChangementActionnaireEnregistréEvent,
  permissionConsulterChangement: boolean,
): TimelineItemProps => {
  const {
    enregistréLe,
    enregistréPar,
    identifiantProjet,
    pièceJustificative,
    actionnaire,
    raison,
  } = event.payload;

  return {
    date: enregistréLe,
    title: 'Actionnaire modifié',
    actor: enregistréPar,
    file: {
      document: Lauréat.Actionnaire.DocumentActionnaire.pièceJustificative({
        identifiantProjet,
        demandéLe: enregistréLe,
        pièceJustificative: {
          format: pièceJustificative.format,
        },
      }),
      ariaLabel: `Télécharger le document joint au changement d'actionnaire en date du ${formatDateToText({ date: enregistréLe, formatLong: true })}`,
    },
    details: (
      <div className="flex flex-col gap-2">
        <div>
          Nouvel actionnaire : <span className="font-semibold">{actionnaire}</span>
        </div>
      </div>
    ),
    reason: raison,
    link: permissionConsulterChangement
      ? {
          url: Routes.Actionnaire.changement.détails(identifiantProjet, enregistréLe),
          label: 'Détail du changement',
          ariaLabel: `Détail du changement d'actionnaire enregistré le ${formatDateToText({ date: enregistréLe, formatLong: true })}`,
        }
      : undefined,
  };
};
