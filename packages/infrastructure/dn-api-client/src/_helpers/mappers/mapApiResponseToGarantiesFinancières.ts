import { createDossierAccessor, type GetDossierQuery } from '../../graphql/index.js';

type MapApiResponseToFichiers = {
  champs: GetDossierQuery['dossier']['champs'];
};

export const mapApiResponseToGarantiesFinancières = ({
  champs,
}: MapApiResponseToFichiers): { format: string; content: ReadableStream } => {
  const accessor = createDossierAccessor(champs, {
    garantiesFinancières: 'Garantie financière de mise en œuvre du projet',
  });

  const [attestation] = accessor.getUrlPièceJustificativeValue('garantiesFinancières');
  const fichier = fetch(attestation.url);

  return {
    content: new ReadableStream({
      start(controller) {
        void fichier
          .then((f) => f.blob())
          .then((b) => {
            const reader = b.stream().getReader();
            function push() {
              reader.read().then(({ done, value }) => {
                if (done) {
                  controller.close();
                  return;
                }
                controller.enqueue(value);
                push();
              });
            }
            push();
          });
      },
    }),
    format: attestation.contentType,
  };
};
