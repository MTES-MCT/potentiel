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
  aucun: string;
};

const libellésParType: Record<DemandeTileType, DemandeTileLibellés> = {
  demande: {
    élément: { singulier: 'demande à instruire', pluriel: 'demandes à instruire' },
    récent: { singulier: 'demande récente', pluriel: 'demandes récentes' },
    aucun: 'Aucune demande à instruire',
  },
  dépôt: {
    élément: { singulier: 'dépôt à instruire', pluriel: 'dépôts à instruire' },
    récent: { singulier: 'dépôt récent', pluriel: 'dépôts récents' },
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
  const { élément, récent, aucun } = libellésParType[typeDemande];
  const récents =
    récent && newCount > 0
      ? `dont ${newCount} ${newCount > 1 ? récent.pluriel : récent.singulier}`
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
            <span className="font-semibold">{`${total} ${total > 1 ? élément.pluriel : élément.singulier}`}</span>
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
