'use client';

import Button from '@codegouvfr/react-dsfr/Button';
import Notice from '@codegouvfr/react-dsfr/Notice';
import { type FC, useState } from 'react';

import { Période } from '@potentiel-domain/periode';

import { ModalWithForm } from '@/components/molecules/ModalWithForm';
import { ColumnPageTemplate } from '@/components/templates/ColumnPage.template';
import { PageTemplate } from '@/components/templates/Page.template';
import { notifierPériodeAction } from '../notifierPériode.action';
import { DétailPériode, type DétailPériodeProps } from './DétailPériode';
import { DétailPériodeBanner, type DétailPériodeBannerProps } from './DétailPériodeBanner';

export type DétailPériodePageProps = DétailPériodeProps & DétailPériodeBannerProps;

export const DétailsPériodePage: FC<DétailPériodePageProps> = (props) => {
  const {
    peutÊtreNotifiée,
    compteCandidats: stats,
    projetsNonImportés,
    appelOffresId,
    périodeId,
  } = props;
  const identifiantPériode = Période.IdentifiantPériode.bind({
    appelOffre: appelOffresId,
    période: périodeId,
  }).formatter();
  return (
    <PageTemplate banner={<DétailPériodeBanner {...props} />}>
      <ColumnPageTemplate
        leftColumn={<DétailPériode {...props} />}
        rightColumn={
          peutÊtreNotifiée && (
            <div className="absolute bottom-0 md:relative md:flex items-center ml-auto gap-4">
              <NotifyButton
                identifiantPériode={identifiantPériode}
                appelOffre={appelOffresId}
                période={périodeId}
                nouveauxCandidatsANotifier={stats.restantsÀNotifierAprèsNotification?.total}
                projetsNonImportés={projetsNonImportés.length}
              />
            </div>
          )
        }
        classes={{
          left: 'flex flex-col gap-8',
          right: 'flex flex-col md:items-center gap-4',
        }}
      />
    </PageTemplate>
  );
};

type NotifyButtonProps = {
  identifiantPériode: string;
  appelOffre: string;
  période: string;
  nouveauxCandidatsANotifier?: number;
  projetsNonImportés?: number;
};

const NotifyButton: FC<NotifyButtonProps> = ({
  identifiantPériode,
  appelOffre,
  période,
  nouveauxCandidatsANotifier,
  projetsNonImportés,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button priority="primary" onClick={() => setIsOpen(true)}>
        {nouveauxCandidatsANotifier
          ? nouveauxCandidatsANotifier === 1
            ? `Notifier le candidat restant`
            : `Notifier les ${nouveauxCandidatsANotifier} candidats restants`
          : projetsNonImportés
            ? 'Notifier les candidats importés'
            : 'Notifier tous les candidats'}
      </Button>

      <ModalWithForm
        id={`notifier-période-${identifiantPériode}`}
        title="Notifier la période"
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        form={{
          id: 'notifier-periode-form',
          action: notifierPériodeAction,
          omitMandatoryFieldsLegend: true,
          children: (
            <>
              {!!projetsNonImportés && (
                <Notice
                  title={
                    projetsNonImportés === 1
                      ? "Une candidature n'a pas pu être importée."
                      : `${projetsNonImportés} candidatures n'ont pas pu être importées.`
                  }
                  severity="warning"
                ></Notice>
              )}
              <p className="mt-3">
                Êtes-vous sûr de vouloir notifier la période {période} de l'appel d'offres{' '}
                {appelOffre} ?
              </p>
              <input type={'hidden'} value={appelOffre} name="appelOffre" />
              <input type={'hidden'} value={période} name="periode" />
            </>
          ),
        }}
      />
    </>
  );
};
