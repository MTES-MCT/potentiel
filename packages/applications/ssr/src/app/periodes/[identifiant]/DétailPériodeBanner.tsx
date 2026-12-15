import type { Période } from '@potentiel-domain/periode';

import { Heading2 } from '@/components/atoms/headings';
import { BadgeStatutPériode } from './BadgeStatutPériode';

export type DétailPériodeBannerProps = {
  périodeId: string;
  appelOffresId: string;
  estPartiellementNotifiée: boolean;
  référenceJoue: string;
  puissanceAppelée: string;
  unitéPuissance: string;
  statut: Période.StatutPériode.RawType;
};

export const DétailPériodeBanner = ({
  appelOffresId,
  estPartiellementNotifiée,
  puissanceAppelée,
  périodeId,
  référenceJoue,
  unitéPuissance,
  statut,
}: DétailPériodeBannerProps) => (
  <div className="flex flex-col gap-3 py-3">
    <Heading2 as="h1" className="flex items-center gap-6">
      <span>
        Période <span className="font-bold">{périodeId}</span>{' '}
        <span className="font-bold">{appelOffresId}</span>
      </span>
      <BadgeStatutPériode estPartiellementNotifiée={estPartiellementNotifiée} statut={statut} />
    </Heading2>
    <div className="text-sm flex flex-col gap-2">
      <div className="flex flex-row gap-3">
        <div className="italic">
          JOUE : <span className="font-semibold">{référenceJoue}</span>
        </div>
      </div>
      <div>
        Puissance appelée :{' '}
        <span>
          {puissanceAppelée} {unitéPuissance}
        </span>
      </div>
    </div>
  </div>
);
