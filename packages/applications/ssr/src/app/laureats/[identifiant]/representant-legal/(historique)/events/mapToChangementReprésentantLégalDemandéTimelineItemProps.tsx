import { Routes } from '@potentiel-applications/routes';
import type { Lauréat } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import type { TimelineItemProps } from '@/components/organisms/timeline';
import { getTypeReprésentantLégalLabel } from '../../_helpers/getTypeReprésentantLégalLabel';

export const mapToChangementReprésentantLégalDemandéTimelineItemProps = (
  event: Lauréat.ReprésentantLégal.ChangementReprésentantLégalDemandéEvent,
  permissionConsulterChangement: boolean,
): TimelineItemProps => {
  const { demandéLe, demandéPar, typeReprésentantLégal, nomReprésentantLégal, identifiantProjet } =
    event.payload;

  return {
    date: demandéLe,
    title: 'Demande de changement de représentant légal déposée',
    actor: demandéPar,
    link: permissionConsulterChangement
      ? {
          url: Routes.ReprésentantLégal.changement.détails(identifiantProjet, demandéLe),
          ariaLabel: `Détail de la demande de changement de représentant légal en date du ${formatDateToText({ date: demandéLe, formatLong: true })}`,
          label: 'Détail de la demande',
        }
      : undefined,
    details: (
      <div className="flex flex-col gap-2">
        <div>
          Type :{' '}
          <span className="font-semibold">
            {getTypeReprésentantLégalLabel(typeReprésentantLégal)}
          </span>
        </div>
        <div>
          Nom : <span className="font-semibold">{nomReprésentantLégal}</span>
        </div>
      </div>
    ),
  };
};
