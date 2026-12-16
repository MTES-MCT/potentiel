import { Routes } from '@potentiel-applications/routes';
import { Lauréat } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import { FormattedSIRET } from '@/components/atoms/FormattedNuméroIdentification';
import type { TimelineItemProps } from '@/components/organisms/timeline';

export const mapToChangementProducteurEnregistréTimelineItemProps = (
  event: Lauréat.Producteur.ChangementProducteurEnregistréEvent,
  permissionConsulterChangement: boolean,
): TimelineItemProps => {
  const {
    enregistréLe,
    enregistréPar,
    identifiantProjet,
    producteur,
    raison,
    numéroIdentification,
  } = event.payload;

  return {
    date: enregistréLe,
    title: 'Producteur modifié',
    actor: enregistréPar,
    file: {
      document: Lauréat.Producteur.DocumentProducteur.pièceJustificative(event.payload),
      ariaLabel: `Télécharger le document joint  au changement de producteur enregistré le ${formatDateToText({ date: enregistréLe, formatLong: true })}`,
    },
    details: (
      <div className="flex flex-col gap-2">
        <div>
          Nouveau producteur : <span className="font-semibold">{producteur}</span>
        </div>
        <div>
          <span>
            Numéro SIRET :{' '}
            <FormattedSIRET className="font-semibold" value={numéroIdentification?.siret} />
          </span>
        </div>
      </div>
    ),
    reason: raison,
    link: permissionConsulterChangement
      ? {
          url: Routes.Producteur.changement.détails(identifiantProjet, enregistréLe),
          label: `Détail du changement`,
          ariaLabel: `Détail du changement de producteur enregistré le ${formatDateToText({ date: enregistréLe, formatLong: true })}`,
        }
      : undefined,
  };
};
