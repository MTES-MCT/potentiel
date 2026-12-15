'use client';

import Notice from '@codegouvfr/react-dsfr/Notice';

type InfoImportPériodeEnCoursProps = { utilisateurÀInitiélImport: boolean };

export const InfoImportPériodeEnCours = ({
  utilisateurÀInitiélImport: utilisateurEstLInitiateurDeLImport,
}: InfoImportPériodeEnCoursProps) => {
  return (
    <Notice
      severity="warning"
      title="L'import des candidats de la période est en cours."
      description={
        utilisateurEstLInitiateurDeLImport
          ? "Vous serez notifié par email une fois l'opération terminée."
          : 'Cette opération peut prendre quelques instants.'
      }
    />
  );
};
