import type { FC } from 'react';

import { Heading1 } from '@/components/atoms/headings';
import { PageTemplate } from '@/components/templates/Page.template';
import {
  ImporterCandidaturesForm,
  type ImporterCandidaturesFormProps,
} from './ImporterCandidatures.form';

type ImporterCandidaturesPageProps = ImporterCandidaturesFormProps;

export const ImporterCandidaturesPage: FC<ImporterCandidaturesPageProps> = ({
  périodes,
  importMultipleAOEtPeriodesPossible,
  estUnReimport,
}) => (
  <PageTemplate banner={<Heading1>Importer des candidats</Heading1>}>
    <ImporterCandidaturesForm
      périodes={périodes}
      importMultipleAOEtPeriodesPossible={importMultipleAOEtPeriodesPossible}
      estUnReimport={estUnReimport}
    />
  </PageTemplate>
);
