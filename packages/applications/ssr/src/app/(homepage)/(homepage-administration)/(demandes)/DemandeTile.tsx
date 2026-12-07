import { fr } from '@codegouvfr/react-dsfr';
import Tile from '@codegouvfr/react-dsfr/Tile';
import clsx from 'clsx';

export type DemandeTileLibellés = {
  élément: {
    singulier: string;
    pluriel: string;
  };
  récent: {
    singulier: string;
    pluriel: string;
  };
  aucun: string;
};

const libellésParDéfaut: DemandeTileLibellés = {
  élément: { singulier: 'demande', pluriel: 'demandes' },
  récent: { singulier: 'une demande récente', pluriel: 'demandes récentes' },
  aucun: 'Aucune demande à instruire',
};

export type DemandeTileProps = {
  titre: string;
  ariaLabel: string;
  href: string;
  total: number;
  new: number;
  libellés?: DemandeTileLibellés;
  nEstPasÀInstruire?: true;
};

export const DemandeTile = ({
  titre,
  ariaLabel,
  href,
  total,
  new: newCount,
  libellés = libellésParDéfaut,
  nEstPasÀInstruire,
}: DemandeTileProps) => {
  const { élément, récent, aucun } = libellés;
  const récents =
    newCount === 1 ? `dont ${récent.singulier}` : `dont ${newCount} ${récent.pluriel}`;
  const commonDesc = total ? (
    <>
      <span className="font-semibold">
        {total} {total > 1 ? élément.pluriel : élément.singulier} à instruire
      </span>
      {newCount > 0 && (
        <>
          <br />
          <span className={clsx(fr.cx('fr-text--sm', 'fr-notice--info'), 'px-1')}>{récents}</span>
        </>
      )}
    </>
  ) : (
    aucun
  );

  return (
    <Tile
      className="w-72"
      enlargeLinkOrButton
      linkProps={{
        href,
        'aria-label': `${ariaLabel}${newCount > 0 ? ` (${récents})` : ''}`,
      }}
      orientation="horizontal"
      title={titre}
      desc={
        nEstPasÀInstruire ? (
          total ? (
            <span className="font-semibold">
              {total} {total > 1 ? 'projets' : 'projet'}
            </span>
          ) : (
            <span>Aucun projet</span>
          )
        ) : (
          commonDesc
        )
      }
      titleAs="h3"
    />
  );
};
