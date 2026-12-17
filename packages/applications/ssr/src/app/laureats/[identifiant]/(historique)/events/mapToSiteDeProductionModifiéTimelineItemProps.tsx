import { Candidature, Lauréat } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import type { TimelineItemProps } from '@/components/organisms/timeline';

export const mapToSiteDeProductionModifiéTimelineItemProps = (
  event: Lauréat.SiteDeProductionModifiéEvent,
): TimelineItemProps => {
  const { localité, coordonnées, modifiéLe, modifiéPar, raison, pièceJustificative } =
    event.payload;

  return {
    date: modifiéLe,
    title: 'Site de production modifié',
    actor: modifiéPar,
    file: pièceJustificative && {
      document: Lauréat.DocumentSiteDeProduction.pièceJustificative(event.payload),
      ariaLabel: `Télécharger le document joint à la modification de site de production enregistrée le ${formatDateToText({ date: modifiéLe, formatLong: true })}`,
    },
    details: (
      <>
        <div className="flex flex-col">
          <span className="font-semibold">Nouveau site de production : </span>
          <span>{localité.adresse1}</span>
          {localité.adresse2 && <span>{localité.adresse2}</span>}
          <span>
            {localité.codePostal} {localité.commune}
          </span>
          <span>
            {localité.département} {localité.région}
          </span>
          {coordonnées && (
            <span>Coordonnées : {Candidature.Coordonnées.bind(coordonnées).formatter()}</span>
          )}
        </div>
      </>
    ),
    reason: raison,
  };
};
