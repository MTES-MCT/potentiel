import type { FC } from 'react';

import { Routes } from '@potentiel-applications/routes';
import type { AppelOffre } from '@potentiel-domain/appel-offre';
import type { Période } from '@potentiel-domain/periode';
import type { IdentifiantProjet } from '@potentiel-domain/projet';
import type { Iso8601DateTime } from '@potentiel-libraries/iso8601-datetime';

import { FormattedDate } from '@/components/atoms/FormattedDate';
import { Heading3 } from '@/components/atoms/headings';
import { Icon, type IconProps } from '@/components/atoms/Icon';
import { Link } from '@/components/atoms/LinkNoPrefetch';
import { InfoImportPériodeEnCours } from './InfoImportPériodeEnCours';
import { InfoProjetsEnErreur } from './InfoProjetsEnErreur';

export type DétailPériodeProps = {
  appelOffresId: string;
  périodeId: string;
  typeImport: AppelOffre.Periode['typeImport'];
  statut: Période.StatutPériode.RawType;
  utilisateurÀInitiélImport: boolean;
  importéLe?: Iso8601DateTime;
  importéPar?: string;
  projetsEnErreur: Array<IdentifiantProjet.ValueType['numéroCRE']>;
  notifiéLe?: Iso8601DateTime;
  notifiéPar?: string;
  compteCandidats: {
    tous: {
      éliminés: number;
      lauréats: number;
      total: number;
    };
    restantsÀNotifierAprèsNotification?: {
      éliminés: number;
      lauréats: number;
      total: number;
    };
  };
};

export const DétailPériode = ({
  appelOffresId,
  périodeId,
  typeImport,
  statut,
  utilisateurÀInitiélImport,
  projetsEnErreur,
  compteCandidats,
  importéLe,
  importéPar,
  notifiéLe,
  notifiéPar,
}: DétailPériodeProps) => (
  <div className="flex flex-col gap-6">
    {statut === 'import-initié' && (
      <InfoImportPériodeEnCours utilisateurÀInitiélImport={utilisateurÀInitiélImport} />
    )}
    {projetsEnErreur.length > 0 && <InfoProjetsEnErreur projetsEnErreur={projetsEnErreur} />}
    <div className="flex gap-2 flex-col">
      <Heading3 as="h2">Import</Heading3>
      <div>
        Source des candidatures :{' '}
        <span className="font-semibold">
          {typeImport === 'csv' ? 'fichier csv' : 'Démarche numérique'}
        </span>
      </div>
      {importéLe && importéPar && (
        <div>
          Période importée le{' '}
          <span className="font-semibold">
            <FormattedDate date={importéLe}></FormattedDate>
          </span>{' '}
          par <span className="font-semibold">{importéPar}</span>
        </div>
      )}
    </div>
    {notifiéLe && notifiéPar && (
      <div className="flex gap-2 flex-col">
        <Heading3 as="h2">Notification</Heading3>
        <div>
          Période notifiée le{' '}
          <span className="font-semibold">
            <FormattedDate date={notifiéLe}></FormattedDate>
          </span>{' '}
          par <span className="font-semibold">{notifiéPar}</span>
        </div>
      </div>
    )}
    <div className="flex flex-col gap-2">
      <Heading3 as="h2">Candidatures</Heading3>
      <div className="flex flex-col gap-2">
        <Stat
          iconProps={{ id: 'fr-icon-file-text-fill', title: 'Total des candidatures' }}
          appelOffre={appelOffresId}
          période={périodeId}
          nombreTotal={compteCandidats.tous.total}
          nombreRestant={compteCandidats.restantsÀNotifierAprèsNotification?.total}
          label="candidature"
        />
        <Stat
          iconProps={{
            id: 'fr-icon-close-circle-fill',
            className: 'text-dsfr-redMarianne-main472-default',
            title: 'Total des éliminés',
          }}
          appelOffre={appelOffresId}
          période={périodeId}
          nombreTotal={compteCandidats.tous.éliminés}
          nombreRestant={compteCandidats.restantsÀNotifierAprèsNotification?.éliminés}
          statut="éliminé"
          label="éliminé"
        />
        <Stat
          iconProps={{
            id: 'fr-icon-checkbox-circle-fill',
            className: 'text-dsfr-greenEmeraude-main632-default',
            title: 'Total des classés',
          }}
          appelOffre={appelOffresId}
          période={périodeId}
          nombreTotal={compteCandidats.tous.lauréats}
          nombreRestant={compteCandidats.restantsÀNotifierAprèsNotification?.lauréats}
          statut="classé"
          label="lauréat"
        />
      </div>
    </div>
  </div>
);

type StatProps = {
  iconProps: IconProps;
  nombreTotal: number;
  nombreRestant?: number;
  statut?: 'éliminé' | 'classé';
  appelOffre: string;
  période: string;
  label: string;
};

const Stat: FC<StatProps> = ({
  appelOffre,
  période,
  iconProps,
  nombreTotal,
  nombreRestant,
  statut,
  label,
}) => {
  return (
    <div className="text-sm flex flex-row gap-2">
      <Icon
        id={iconProps.id}
        className={iconProps.className}
        size={iconProps.size}
        title={iconProps.title}
        ariaLabel={iconProps.title}
      />

      <div className="">
        <Link
          href={Routes.Candidature.lister({
            appelOffre,
            periode: période,
            statut,
          })}
        >
          {formatStat(nombreTotal, label)}
        </Link>
        {nombreRestant !== undefined && nombreTotal !== 0 && (
          <Link
            href={Routes.Candidature.lister({
              appelOffre,
              periode: période,
              statut,
              notifie: 'a-notifier',
            })}
            className="italic"
          >
            {' '}
            (dont {nombreRestant} à notifier)
          </Link>
        )}
      </div>
    </div>
  );
};

const formatStat = (n: number, text: string) => `${n} ${text}${n > 1 ? 's' : ''}`;
