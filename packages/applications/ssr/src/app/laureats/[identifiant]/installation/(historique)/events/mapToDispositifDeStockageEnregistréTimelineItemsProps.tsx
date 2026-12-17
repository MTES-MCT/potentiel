import { Routes } from '@potentiel-applications/routes';
import { Lauréat } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import type { TimelineItemProps } from '@/components/organisms/timeline';
import { DétailsDispositifDeStockage } from '../../dispositif-de-stockage/DétailsDispositifDeStockage';

export const mapToDispositifDeStockageEnregistréTimelineItemsProps = (
  {
    payload: {
      dispositifDeStockage,
      raison,
      pièceJustificative,
      identifiantProjet,
      enregistréLe,
      enregistréPar,
    },
  }: Lauréat.Installation.ChangementDispositifDeStockageEnregistréEvent,
  permissionConsulterChangement: boolean,
): TimelineItemProps => ({
  date: enregistréLe,
  actor: enregistréPar,
  title: 'Dispositif de stockage modifié',
  file: pièceJustificative
    ? {
        document: Lauréat.Installation.DocumentDispositifDeStockage.pièceJustificative({
          identifiantProjet,
          enregistréLe,
          pièceJustificative: {
            format: pièceJustificative.format,
          },
        }),
        ariaLabel: `Télécharger le document joint au changement de dispositif de stockage enregistré le ${formatDateToText({ date: enregistréLe, formatLong: true })}`,
      }
    : undefined,
  details: <DétailsDispositifDeStockage dispositifDeStockage={dispositifDeStockage} />,
  reason: raison,
  link: permissionConsulterChangement
    ? {
        url: Routes.Installation.changement.dispositifDeStockage.détails(
          identifiantProjet,
          enregistréLe,
        ),
        label: 'Détail du changement',
        ariaLabel: `Détail du changement de dispositif de stockage enregistré le ${formatDateToText({ date: enregistréLe, formatLong: true })}`,
      }
    : undefined,
});
