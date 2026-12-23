import { mergeDocuments } from '@potentiel-libraries/pdf';

export const mergePdfs = (urls: string[]): ReadableStream<Uint8Array> => {
  let reader: ReadableStreamDefaultReader<Uint8Array>;

  return new ReadableStream({
    async start() {
      const documents = await Promise.all(
        urls.map(async (url) => {
          const response = await fetch(url);
          if (!response.ok) {
            throw new Error(`Impossible de récupérer le document PDF : ${response.status}`);
          }
          return response.blob();
        }),
      );

      reader = (await mergeDocuments(documents)).stream().getReader();
    },
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) {
        controller.close();
      } else {
        controller.enqueue(value);
      }
    },
    async cancel(reason) {
      await reader.cancel(reason);
    },
  });
};
