import Tooltip from '@codegouvfr/react-dsfr/Tooltip';

import { Routes } from '@potentiel-applications/routes';
import type { Période } from '@potentiel-domain/periode';

import { Heading2 } from '@/components/atoms/headings';
import { Icon } from '@/components/atoms/Icon';
import { Link } from '@/components/atoms/LinkNoPrefetch';
import { BadgeStatutPériode } from './BadgeStatutPériode';

export type DétailPériodeBannerProps = {
  périodeId: string;
  appelOffresId: string;
  estPartiellementNotifiée: boolean;
  lienCahierDesCharges: string;
  référenceJoue: string;
  puissanceAppelée: string;
  unitéPuissance: string;
  afficherLienSynthèse: boolean;
  statut: Période.StatutPériode.RawType;
};

export const DétailPériodeBanner = ({
  appelOffresId,
  lienCahierDesCharges,
  estPartiellementNotifiée,
  puissanceAppelée,
  périodeId,
  référenceJoue,
  unitéPuissance,
  afficherLienSynthèse,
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
        <Link href={lienCahierDesCharges} target="_blank" rel="noopener noreferrer">
          Cahier des charges
        </Link>
        <div className="italic">
          (JOUE : <span className="font-semibold">{référenceJoue}</span>)
        </div>
      </div>
      <div>
        Puissance appelée :{' '}
        <span>
          {puissanceAppelée} {unitéPuissance}
        </span>
      </div>
      {afficherLienSynthèse && (
        <div className="flex flex-row gap-2">
          <Link
            target="_blank"
            rel="noopener noreferrer"
            href={Routes.Période.exporterSynthèsePériode({
              appelOffre: appelOffresId,
              periode: périodeId,
              type: 'candidature',
            })}
            aria-label={`Télécharger la synthèse de la période ${périodeId} de l'appel d'offres ${appelOffresId} (données de candidature) au format PDF`}
          >
            Synthèse de la période - données de candidature sans modifications
          </Link>
          <Tooltip title="Cette synthèse contient les données de candidature et ne tient pas compte des éventuelles démarches et modifications de projet postérieures à la désignation.">
            <Icon id="ri-information-line" size="sm" />
          </Tooltip>
        </div>
      )}
    </div>
  </div>
);
