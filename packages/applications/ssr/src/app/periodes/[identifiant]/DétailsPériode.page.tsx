'use client';
import type { FC } from 'react';

import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { Période } from '@potentiel-domain/periode';
import type { IdentifiantProjet } from '@potentiel-domain/projet';
import type { Iso8601DateTime } from '@potentiel-libraries/iso8601-datetime';

import { ColumnPageTemplate } from '@/components/templates/ColumnPage.template';
import { PageTemplate } from '@/components/templates/Page.template';
import { DétailPériode } from './DétailPériode';
import { DétailPériodeActions } from './DétailPériodeActions';
import { DétailPériodeBanner } from './DétailPériodeBanner';

export type DétailPériodePageProps = {
  périodeId: string;
  appelOffresId: string;
  typeImport: AppelOffre.Periode['typeImport'];
  référenceJoue: string;
  puissanceAppelée: string;
  unitéPuissance: string;
  lienCahierDesCharges: string;

  utilisateurÀInitiélImport: boolean;

  statut: Période.StatutPériode.RawType;
  peutÊtreNotifiée: boolean;
  peutÊtreImportée: boolean;
  estPartiellementNotifiée: boolean;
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

export const DétailsPériodePage: FC<DétailPériodePageProps> = (props) => {
  return (
    <PageTemplate banner={<DétailPériodeBanner {...props} />}>
      <ColumnPageTemplate
        leftColumn={<DétailPériode {...props} />}
        rightColumn={
          <DétailPériodeActions
            afficherLienSynthèse={props.compteCandidats.tous.total > 0}
            identifiantPériode={Période.IdentifiantPériode.bind({
              appelOffre: props.appelOffresId,
              période: props.périodeId,
            }).formatter()}
            lienCahierDesCharges={props.lienCahierDesCharges}
            peutÊtreNotifiée={props.peutÊtreNotifiée}
            nombreDeCandidatsRestantÀNotifier={
              props.compteCandidats.restantsÀNotifierAprèsNotification?.total
            }
            nombreDeProjetsEnErreur={props.projetsEnErreur.length}
            estNotifiée={!!props.notifiéLe}
            peutÊtreImportée={props.peutÊtreImportée}
          />
        }
        classes={{
          left: 'flex flex-col gap-8',
          right: 'flex flex-col md:items-center gap-4',
        }}
      />
    </PageTemplate>
  );
};
