import { Routes } from '@potentiel-applications/routes';
import { Lauréat } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import type { TimelineItemProps } from '@/components/organisms/timeline';

export const mapToAbandonDemandéTimelineItemProps = (
  event: Lauréat.Abandon.AbandonDemandéEvent | Lauréat.Abandon.AbandonDemandéEventV1,
  permissionConsulterChangement: boolean,
): TimelineItemProps => {
  const { demandéLe, demandéPar, identifiantProjet, pièceJustificative } = event.payload;
  const estPPA = event.type === 'AbandonDemandé-V2' && event.payload.ppaSignalé;
  const estRecandidature = event.type === 'AbandonDemandé-V1' && event.payload.recandidature;
  return {
    date: demandéLe,
    title: "Demande d'abandon déposée",
    actor: demandéPar,
    file: pièceJustificative && {
      document: Lauréat.Abandon.DocumentAbandon.pièceJustificative({
        identifiantProjet,
        demandéLe,
        pièceJustificative,
      }),
      ariaLabel: `Télécharger le document joint à la demande d'abandon en date du ${formatDateToText({ date: demandéLe, formatLong: true })}`,
    },
    link: permissionConsulterChangement
      ? {
          url: Routes.Abandon.détail(identifiantProjet, demandéLe),
          ariaLabel: `Détail de la demande d'abandon en date du ${formatDateToText({ date: demandéLe, formatLong: true })}`,
          label: 'Détail de la demande',
        }
      : undefined,
    details:
      estPPA || estRecandidature ? (
        <>
          {estPPA && (
            <div className="mb-4">
              Le projet a été déclaré comme étant signataire d'un{' '}
              <span className="font-semibold">contrat de vente de gré à gré (PPA)</span>.
            </div>
          )}
          {estRecandidature && (
            <div className="mb-4">
              Le projet s'inscrit dans un{' '}
              <span className="font-semibold">contexte de recandidature</span>.
            </div>
          )}
        </>
      ) : null,
  };
};
