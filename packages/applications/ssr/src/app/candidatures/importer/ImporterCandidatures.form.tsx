'use client';

import Checkbox from '@codegouvfr/react-dsfr/Checkbox';
import Select from '@codegouvfr/react-dsfr/SelectNext';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { type FC, useCallback, useEffect, useRef, useState } from 'react';
import { match } from 'ts-pattern';

import type { PlainType } from '@potentiel-domain/core';
import { Période } from '@potentiel-domain/periode';

import { ImporterCandidaturesParCSVForm } from './(csv)/ImporterCandidaturesParCSV.form';
import { ImporterCandidaturesParDémarcheNumériqueForm } from './(demarche-simplifiée)/ImporterCandidaturesParDémarcheNumérique.form';

export type ImporterCandidaturesFormProps = {
  périodes: Array<{
    identifiantPériode: PlainType<Période.IdentifiantPériode.ValueType>;
    typeImport: Période.ListerPériodeItemReadModel['typeImport'];
    nombreDeCandidatsDéjàImportés: number;
  }>;
  importMultipleAOEtPeriodesPossible: boolean;
  estUnReimport: boolean;
};

export const ImporterCandidaturesForm: FC<ImporterCandidaturesFormProps> = ({
  périodes,
  importMultipleAOEtPeriodesPossible,
  estUnReimport,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const getDefaultPériode = () => {
    const appelOffre = searchParams.get('appelOffre');
    const période = searchParams.get('periode');

    if (appelOffre && période) {
      return Période.IdentifiantPériode.bind({ appelOffre, période });
    }

    return périodes.length === 1
      ? Période.IdentifiantPériode.bind(périodes[0].identifiantPériode)
      : undefined;
  };

  const [période, setPériode] = useState<Période.IdentifiantPériode.ValueType | undefined>(
    getDefaultPériode,
  );

  const [modeMultiple, setModeMultiple] = useState(false);

  const typeImport = périodes.find(({ identifiantPériode }) =>
    période?.estÉgaleÀ(Période.IdentifiantPériode.bind(identifiantPériode)),
  )?.typeImport;

  const nombreDeCandidatsDéjàImportés = périodes.find(({ identifiantPériode }) =>
    période?.estÉgaleÀ(Période.IdentifiantPériode.bind(identifiantPériode)),
  )?.nombreDeCandidatsDéjàImportés;

  const setReimportUrlParams = useCallback(
    (estUnReimport: boolean) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set('estUnReimport', estUnReimport.toString());

      return params.toString();
    },
    [searchParams],
  );

  const reimportCheckboxRef = useRef<HTMLInputElement>(null);

  const [reimportChecked, setReimportChecked] = useState(estUnReimport);

  useEffect(() => {
    if (sessionStorage.getItem('focus-reimport-checkbox') !== 'true') {
      return;
    }

    sessionStorage.removeItem('focus-reimport-checkbox');
    reimportCheckboxRef.current?.focus();
  }, []);

  return (
    <div>
      {importMultipleAOEtPeriodesPossible && (
        <Checkbox
          id="importMultipleAOEtPeriode"
          className="my-2"
          small
          options={[
            {
              label: "Importer un fichier CSV contenant de multiples appels d'offres et périodes",
              hintText: (
                <>
                  Cette option est destinée aux{' '}
                  <span className="font-semibold">environnements de test uniquement</span>. <br />
                </>
              ),
              nativeInputProps: {
                name: 'importMultipleAOEtPeriode',
                value: 'true',
                checked: modeMultiple,
                onChange: (ev) => {
                  setModeMultiple(ev.target.checked);
                },
              },
            },
          ]}
        />
      )}

      {!modeMultiple && (
        <div className="flex items-start flex-col mb-6">
          <Select
            label="Période"
            state={période ? 'default' : 'info'}
            className="mb-4 md:w-[430px]"
            stateRelatedMessage={période ? undefined : `Veuillez saisir une période`}
            options={périodes
              .map(({ identifiantPériode }) => Période.IdentifiantPériode.bind(identifiantPériode))
              .map((identifiantPériode) => ({
                label: `${identifiantPériode.appelOffre} - P${identifiantPériode.période}`,
                value: identifiantPériode.formatter(),
              }))}
            nativeSelectProps={{
              name: 'periode',
              value: période?.formatter(),
              onChange: ({ target: { value } }) =>
                setPériode(Période.IdentifiantPériode.convertirEnValueType(value)),
              required: true,
            }}
          />

          <Checkbox
            small
            options={[
              {
                label: "Permettre l'import de candidats oubliés sur une période déjà notifiée",
                nativeInputProps: {
                  ref: reimportCheckboxRef,
                  checked: reimportChecked,
                  onChange: ({ target }) => {
                    setReimportChecked(target.checked);
                    sessionStorage.setItem('focus-reimport-checkbox', 'true');
                    router.push(`${pathname}?${setReimportUrlParams(target.checked)}`);
                    router.refresh();
                  },
                },
              },
            ]}
          />
        </div>
      )}

      {modeMultiple ? (
        <ImporterCandidaturesParCSVForm modeMultiple />
      ) : typeImport && période ? (
        <>
          <hr />
          <div className="mt-6 md:mt-0">
            {match(typeImport)
              .with('csv', () => (
                <ImporterCandidaturesParCSVForm
                  appelOffre={période.appelOffre}
                  période={période.période}
                />
              ))
              .with('démarche-numérique', () => (
                <ImporterCandidaturesParDémarcheNumériqueForm
                  appelOffre={période.appelOffre}
                  période={période.période}
                  nombreDeCandidatsDéjàImportés={nombreDeCandidatsDéjàImportés ?? 0}
                />
              ))
              .exhaustive()}
          </div>
        </>
      ) : undefined}
    </div>
  );
};
