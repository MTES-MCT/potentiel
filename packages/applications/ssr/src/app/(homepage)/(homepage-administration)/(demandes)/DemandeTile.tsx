import { fr } from '@codegouvfr/react-dsfr';
import Tile from '@codegouvfr/react-dsfr/Tile';
import clsx from 'clsx';

export type DemandeTileType = 'demande' | 'dépôt' | 'projet';

type DemandeTileLibellés = {
  élément: {
    singulier: string;
    pluriel: string;
  };
  récent?: {
    singulier: string;
    pluriel: string;
  };
  suffixe?: string;
  aucun: string;
};

const libellésParType: Record<DemandeTileType, DemandeTileLibellés> = {
  demande: {
    élément: { singulier: 'demande', pluriel: 'demandes' },
    récent: { singulier: 'une demande récente', pluriel: 'demandes récentes' },
    suffixe: 'à instruire',
    aucun: 'Aucune demande à instruire',
  },
  dépôt: {
    élément: { singulier: 'dépôt', pluriel: 'dépôts' },
    récent: { singulier: 'un dépôt récent', pluriel: 'dépôts récents' },
    suffixe: 'à instruire',
    aucun: 'Aucun dépôt à instruire',
  },
  projet: {
    élément: { singulier: 'projet', pluriel: 'projets' },
    aucun: 'Aucun projet',
  },
};

export type DemandeTileProps = {
  titre: string;
  ariaLabel: string;
  href: string;
  total: number;
  new: number;
  typeDemande?: DemandeTileType;
};

export const DemandeTile = ({
  titre,
  ariaLabel,
  href,
  total,
  new: newCount,
  typeDemande = 'demande',
}: DemandeTileProps) => {
  const { élément, récent, suffixe, aucun } = libellésParType[typeDemande];
  const récents =
    récent && newCount > 0
      ? newCount === 1
        ? `dont ${récent.singulier}`
        : `dont ${newCount} ${récent.pluriel}`
      : undefined;

  return (
    <Tile
      className="w-72"
      enlargeLinkOrButton
      linkProps={{
        href,
        'aria-label': `${ariaLabel}${récents ? ` (${récents})` : ''}`,
      }}
      orientation="horizontal"
      title={titre}
      desc={
        total ? (
          <>
            <span className="font-semibold">
              {[total, total > 1 ? élément.pluriel : élément.singulier, suffixe]
                .filter(Boolean)
                .join(' ')}
            </span>
            {récents && (
              <>
                <br />
                <span className={clsx(fr.cx('fr-text--sm', 'fr-notice--info'), 'px-1')}>
                  {récents}
                </span>
              </>
            )}
          </>
        ) : (
          aucun
        )
      }
      titleAs="h3"
    />
  );
};
