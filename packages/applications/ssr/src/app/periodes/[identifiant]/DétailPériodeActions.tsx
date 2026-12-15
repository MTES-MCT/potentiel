import { Button } from '@codegouvfr/react-dsfr/Button';
import Notice from '@codegouvfr/react-dsfr/Notice';
import { type FC, useState } from 'react';

import { Routes } from '@potentiel-applications/routes';
import { Période } from '@potentiel-domain/periode';

import { ModalWithForm } from '@/components/molecules/ModalWithForm';
import { notifierPériodeAction } from '../notifierPériode.action';

export type DétailPériodeActionsProps = {
  identifiantPériode: Période.IdentifiantPériode.RawType;
  lienCahierDesCharges: string;
  afficherLienSynthèse: boolean;

  peutÊtreImportée: boolean;
  estNotifiée: boolean;

  peutÊtreNotifiée: boolean;

  nombreDeCandidatsRestantÀNotifier?: number;
  nombreDeProjetsEnErreur?: number;
};

export const DétailPériodeActions = ({
  peutÊtreNotifiée,
  peutÊtreImportée,
  nombreDeCandidatsRestantÀNotifier,
  nombreDeProjetsEnErreur,
  afficherLienSynthèse,
  lienCahierDesCharges,
  identifiantPériode,
  estNotifiée,
}: DétailPériodeActionsProps) => {
  const { appelOffre, période } =
    Période.IdentifiantPériode.convertirEnValueType(identifiantPériode);
  return (
    <div className="absolute bottom-0 md:relative md:flex ml-auto flex-col gap-4">
      {peutÊtreNotifiée && (
        <NotifyButton
          identifiantPériode={identifiantPériode}
          appelOffres={appelOffre}
          période={période}
          nombreDeCandidatsRestantÀNotifier={nombreDeCandidatsRestantÀNotifier}
          nombreDeProjetsEnErreur={nombreDeProjetsEnErreur}
        />
      )}
      {peutÊtreImportée && (
        <Button
          className="whitespace-nowrap"
          linkProps={{
            href: Routes.Candidature.importer({
              appelOffre,
              periode: période,
              estUnReimport: estNotifiée,
            }),
          }}
          priority="secondary"
        >
          Importer des candidats
        </Button>
      )}
      {afficherLienSynthèse && (
        <Button
          className="whitespace-nowrap"
          linkProps={{
            href: Routes.Période.exporterSynthèsePériode({
              appelOffre: appelOffre,
              periode: période,
              type: 'candidature',
            }),
            target: '_blank',
          }}
          title={`Afficher le document de synthèse de la période (données de candidature) dans un nouvel onglet`}
          aria-label={`Afficher le document de synthèse de la période (données de candidature) dans un nouvel onglet`}
          priority="secondary"
        >
          Document PDF de synthèse
        </Button>
      )}
      <Button
        className="whitespace-nowrap"
        linkProps={{
          href: lienCahierDesCharges,
          target: '_blank',
        }}
        aria-label={`Consulter le cahier des charges dans un nouvel onglet`}
        priority="secondary"
      >
        Cahier des charges
      </Button>
    </div>
  );
};

type NotifyButtonProps = {
  identifiantPériode: string;
  appelOffres: string;
  période: string;
  nombreDeCandidatsRestantÀNotifier?: number;
  nombreDeProjetsEnErreur?: number;
};

const NotifyButton: FC<NotifyButtonProps> = ({
  identifiantPériode,
  nombreDeCandidatsRestantÀNotifier,
  nombreDeProjetsEnErreur,
  appelOffres,
  période,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button priority="primary" onClick={() => setIsOpen(true)}>
        {nombreDeCandidatsRestantÀNotifier
          ? nombreDeCandidatsRestantÀNotifier === 1
            ? `Notifier le candidat restant`
            : `Notifier les ${nombreDeCandidatsRestantÀNotifier} candidats restants`
          : nombreDeProjetsEnErreur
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
              {!!nombreDeProjetsEnErreur && (
                <Notice
                  title={
                    nombreDeProjetsEnErreur === 1
                      ? "Une candidature n'a pas pu être importée."
                      : `${nombreDeProjetsEnErreur} candidatures n'ont pas pu être importées.`
                  }
                  severity="warning"
                ></Notice>
              )}
              <p className="mt-3">
                Êtes-vous sûr de vouloir notifier la période {période} de l'appel d'offres{' '}
                {appelOffres} ?
              </p>
              <input type={'hidden'} value={appelOffres} name="appelOffre" />
              <input type={'hidden'} value={période} name="periode" />
            </>
          ),
        }}
      />
    </>
  );
};
