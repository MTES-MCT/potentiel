import { extension } from 'mime-types';
import PizZip from 'pizzip';

export const zipDocuments = (
  documents: Array<{
    url: string;
    contentType: string;
  }>,
): ReadableStream<Uint8Array> => {
  return new ReadableStream({
    async start(controller) {
      const zip = new PizZip();

      for (let i = 0; i < documents.length; i++) {
        const document = documents[i];
        const fichier = await fetch(document.url);
        if (!fichier.ok) {
          throw new Error(`Impossible de récupérer le document : ${fichier.status}`);
        }

        const fileName =
          new URL(document.url).searchParams.get('filename') ??
          `pièce-${i + 1}.${extension(document.contentType)}`;

        zip.file(fileName, await fichier.arrayBuffer());
      }

      controller.enqueue(
        zip.generate({
          compression: 'DEFLATE',
          mimeType: 'application/zip',
          type: 'uint8array',
        }),
      );
      controller.close();
    },
  });
};
