'use client';

import Notice from '@codegouvfr/react-dsfr/Notice';
import Table from '@codegouvfr/react-dsfr/Table';
import { type FC, useState } from 'react';

import { Routes } from '@potentiel-applications/routes';
import { Période } from '@potentiel-domain/periode';

import { UploadNewOrModifyExistingDocument } from '@/components/atoms/form/document/UploadNewOrModifyExistingDocument';
import { Form } from '@/components/atoms/form/Form';
import { Link } from '@/components/atoms/LinkNoPrefetch';
import type { ValidationErrors } from '@/utils/formAction';
import {
  type ImporterCandidaturesParDémarcheNumériqueFormKeys,
  importerCandidaturesParDémarcheNumériqueAction,
} from './importerCandidaturesParDémarcheNumérique.action';

export type ImporterCandidaturesParDémarcheNumériqueFormProps = {
  appelOffre: string;
  période: string;
  nombreDeCandidatsDéjàImportés: number;
};

export const ImporterCandidaturesParDémarcheNumériqueForm: FC<
  ImporterCandidaturesParDémarcheNumériqueFormProps
> = ({ appelOffre, période, nombreDeCandidatsDéjàImportés }) => {
  const [validationErrors, setValidationErrors] = useState<
    ValidationErrors<ImporterCandidaturesParDémarcheNumériqueFormKeys>
  >({});

  return (
    <>
      {nombreDeCandidatsDéjàImportés > 0 && (
        <Notice
          title={`${nombreDeCandidatsDéjàImportés} candidatures ont déjà été importées pour cette période.`}
          description={
            <span>
              <Link
                href={Routes.Période.consulter(
                  Période.IdentifiantPériode.convertirEnValueType(
                    `${appelOffre}#${période}`,
                  ).formatter(),
                )}
              >
                Voir le détail de la période.
              </Link>
              <br />
              Il n'est pas possible d'importer deux fois le même projet. Vous pouvez modifier les
              données d'une candidature depuis sa page de détail.
            </span>
          }
          className="mb-7"
        />
      )}
      <div className="mb-4 text-lg">
        Importer des candidats de la <span className="font-semibold">période {période}</span> de
        l'appel d'offres <span className="font-semibold">{appelOffre}</span> depuis{' '}
        <span className="font-semibold">Démarche Numérique</span>.
      </div>
      <div className="flex flex-col items-start lg:flex-row gap-6">
        <Form
          action={importerCandidaturesParDémarcheNumériqueAction}
          pendingModal={{
            id: 'form-import-candidatures',
            title: 'Importer des candidats',
            children: 'Import des candidats en cours ...',
          }}
          onValidationError={(validationErrors) => setValidationErrors(validationErrors)}
          actionButtons={{
            submitLabel: 'Importer',
          }}
          className="flex-1"
        >
          <input type="hidden" name="appelOffre" value={appelOffre} />
          <input type="hidden" name="periode" value={période} />

          <UploadNewOrModifyExistingDocument
            label="Fichier CSV d'instruction des candidatures"
            name="fichierInstruction"
            required
            formats={['csv']}
            state={validationErrors['fichierInstruction'] ? 'error' : 'default'}
            stateRelatedMessage={validationErrors['fichierInstruction']}
          />
        </Form>
        <div className="flex-auto md:max-w-xl items-stretch mt-4">
          <div className="font-bold text-base">
            Format des données du fichier csv d'instruction attendu :
          </div>
          <Table
            headers={['Intitulé colonne', 'Format donnée', 'Règle']}
            data={[
              ['numeroDossierDN', 'chaîne de caractères', 'requis'],
              ['statut', '"retenu" ou "éliminé"', 'requis'],
              ['note', 'nombre', 'optionnel'],
              ['motifElimination', 'chaîne de caractères', 'requis pour les projets éliminés'],
              [
                'volumeReserve',
                '"oui" ou "non"',
                'requis pour les candidats retenus des périodes avec volume réservé',
              ],
            ]}
          />
        </div>
      </div>
    </>
  );
};
