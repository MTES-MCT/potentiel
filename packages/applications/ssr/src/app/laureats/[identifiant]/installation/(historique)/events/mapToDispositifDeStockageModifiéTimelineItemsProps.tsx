import { Lauréat } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import type { TimelineItemProps } from '@/components/organisms/timeline';
import { DétailsDispositifDeStockage } from '../../dispositif-de-stockage/DétailsDispositifDeStockage';

export const mapToDispositifDeStockageModifiéTimelineItemsProps = ({
  payload: {
    dispositifDeStockage,
    raison,
    pièceJustificative,
    identifiantProjet,
    modifiéLe,
    modifiéPar,
  },
}: Lauréat.Installation.DispositifDeStockageModifiéEvent): TimelineItemProps => ({
  date: modifiéLe,
  actor: modifiéPar,

  title: 'Dispositif de stockage modifié',
  file: pièceJustificative
    ? {
        document: Lauréat.Installation.DocumentDispositifDeStockage.pièceJustificative({
          identifiantProjet,
          enregistréLe: modifiéLe,
          pièceJustificative: {
            format: pièceJustificative.format,
          },
        }),
        ariaLabel: `Télécharger le document joint au changement de dispositif de stockage modifié le ${formatDateToText({ date: modifiéLe, formatLong: true })}`,
      }
    : undefined,
  details: (
    <div className="flex flex-col gap-2">
      <DétailsDispositifDeStockage dispositifDeStockage={dispositifDeStockage} />
    </div>
  ),
  reason: raison,
});
