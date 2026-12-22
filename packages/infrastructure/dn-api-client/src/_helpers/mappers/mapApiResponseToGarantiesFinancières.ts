import { createDossierAccessor, type GetDossierQuery } from '../../graphql/index.js';
import { mergePdfs } from '../files/mergePdfs.js';
import { zipDocuments } from '../files/zipDocuments.js';

type MapApiResponseToFichiers = {
  champs: GetDossierQuery['dossier']['champs'];
};

export const mapApiResponseToGarantiesFinancières = ({
  champs,
}: MapApiResponseToFichiers): { format: string; content: ReadableStream } | undefined => {
  const accessor = createDossierAccessor(champs, {
    garantiesFinancières: 'Garantie financière de mise en œuvre du projet',
  });

  const attestations = accessor.getUrlPièceJustificativeValue('garantiesFinancières');

  if (attestations.length === 0) {
    return undefined;
  }

  if (attestations.length === 1) {
    const [attestation] = attestations;
    return {
      content: new ReadableStream({
        async start(controller) {
          const fichier = fetch(attestation.url);
          const data = await (await fichier).blob();
          const reader = data.stream().getReader();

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
        },
      }),
      // TODO vérifier format !
      format: attestation.contentType,
    };
  }

  const isPdfOnly = attestations.every((a) => a.contentType === 'application/pdf');

  // TODO tester ce cas !
  if (isPdfOnly) {
    return {
      format: 'application/pdf',
      content: mergePdfs(attestations.map((a) => a.url)),
    };
  }

  // TODO tester ce cas !
  return {
    format: 'application/zip',
    content: zipDocuments(attestations),
  };
};
