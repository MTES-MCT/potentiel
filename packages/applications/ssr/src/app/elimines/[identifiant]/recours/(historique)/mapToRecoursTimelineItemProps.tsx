import { match, P } from 'ts-pattern';

import type { Éliminé } from '@potentiel-domain/projet';

import type { TimelineItemProps } from '@/components/organisms/timeline';
import {
  mapToRecoursAccordéTimelineItemProps,
  mapToRecoursAnnuléTimelineItemProps,
  mapToRecoursDemandéTimelineItemProps,
  mapToRecoursPasséEnInstructionTimelineItemProp,
  mapToRecoursRejetéTimelineItemProps,
} from './events';

export const mapToRecoursTimelineItemProps = (
  event: Éliminé.Recours.HistoriqueRecoursProjetListItemReadModel,
  permissionConsulterChangement: boolean,
) =>
  match(event)
    .returnType<TimelineItemProps>()
    .with(
      {
        type: 'RecoursDemandé-V1',
      },
      (event) => mapToRecoursDemandéTimelineItemProps(event, permissionConsulterChangement),
    )
    .with(
      {
        type: 'RecoursAnnulé-V1',
      },
      mapToRecoursAnnuléTimelineItemProps,
    )
    .with(
      {
        type: P.union('RecoursAccordé-V1', 'RecoursAccordé-V2'),
      },
      mapToRecoursAccordéTimelineItemProps,
    )
    .with(
      {
        type: 'RecoursRejeté-V1',
      },
      mapToRecoursRejetéTimelineItemProps,
    )
    .with(
      {
        type: 'RecoursPasséEnInstruction-V1',
      },
      mapToRecoursPasséEnInstructionTimelineItemProp,
    )
    .with({ type: 'RecoursArchivé-V1' }, ({ payload }) => ({
      date: payload.archivéLe,
      actor: payload.archivéPar,
      title: 'Demande de recours archivée',
    }))
    .with({ type: 'RecoursDésarchivé-V1' }, ({ payload }) => ({
      date: payload.désarchivéLe,
      actor: payload.désarchivéPar,
      title: 'Demande de recours désarchivée',
    }))
    .exhaustive();
