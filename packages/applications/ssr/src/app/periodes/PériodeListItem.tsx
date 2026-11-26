'use client';

import Button from '@codegouvfr/react-dsfr/Button';
import type { FC } from 'react';

import { Routes } from '@potentiel-applications/routes';
import { Période } from '@potentiel-domain/periode';

import { BadgeStatutPériode } from './[identifiant]/BadgeStatutPériode';

export type PériodeListItemProps = {
  identifiantPériode: string;
  statut: Période.StatutPériode.RawType;
  estPartiellementNotifiée: boolean;
};

export const PériodeListItem: FC<PériodeListItemProps> = ({
  identifiantPériode,
  statut,
  estPartiellementNotifiée,
}) => {
  const { appelOffre, période } =
    Période.IdentifiantPériode.convertirEnValueType(identifiantPériode);
  return (
    <div className="relative md:pb-0 flex flex-1 flex-col gap-6">
      <div className="flex flex-col">
        <div className="flex items-center">
          <div className="leading-5">
            Période <span className="font-bold">{période}</span> de l'appel d'offres{' '}
            <span className="font-bold">{appelOffre}</span>
          </div>

          <Button
            className="md:flex ml-auto"
            linkProps={{
              href: Routes.Période.consulter(identifiantPériode),
            }}
            aria-label={`Détail de la période ${période} ${appelOffre}`}
          >
            Consulter
          </Button>
        </div>
        <BadgeStatutPériode estPartiellementNotifiée={estPartiellementNotifiée} statut={statut} />
      </div>
    </div>
  );
};
