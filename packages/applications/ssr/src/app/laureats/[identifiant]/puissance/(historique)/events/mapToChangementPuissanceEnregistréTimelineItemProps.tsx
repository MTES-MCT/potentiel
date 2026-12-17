import { Routes } from '@potentiel-applications/routes';
import { Lauréat } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import type { TimelineItemProps } from '@/components/organisms/timeline';

export const mapToChangementPuissanceEnregistréTimelineItemProps = (
  event: Lauréat.Puissance.ChangementPuissanceEnregistréEvent,
  unitéPuissance: string,
  permissionConsulterChangement: boolean,
): TimelineItemProps => {
  const {
    enregistréLe,
    enregistréPar,
    identifiantProjet,
    pièceJustificative,
    puissance,
    puissanceDeSite,
    raison,
  } = event.payload;

  return {
    date: enregistréLe,
    title: 'Puissance modifiée',
    actor: enregistréPar,
    file: pièceJustificative && {
      document: Lauréat.Puissance.DocumentPuissance.pièceJustificative({
        identifiantProjet,
        demandéLe: enregistréLe,
        pièceJustificative,
      }),
      ariaLabel: `Télécharger le document joint au changement de puissance en date du ${formatDateToText({ date: enregistréLe, formatLong: true })}`,
    },
    details: (
      <div className="flex flex-col gap-2">
        <div>
          Nouvelle puissance :{' '}
          <span className="font-semibold">
            {puissance} {unitéPuissance}
          </span>
        </div>
        {puissanceDeSite !== undefined ? (
          <div>
            Nouvelle puissance de site :{' '}
            <span className="font-semibold">
              {puissanceDeSite} {unitéPuissance}
            </span>
          </div>
        ) : null}
      </div>
    ),
    reason: raison,
    link: permissionConsulterChangement
      ? {
          url: Routes.Puissance.changement.détails(identifiantProjet, enregistréLe),
          label: 'Détail du changement',
          ariaLabel: `Détail du changement de puissance enregistré le ${formatDateToText({ date: enregistréLe, formatLong: true })}`,
        }
      : undefined,
  };
};
