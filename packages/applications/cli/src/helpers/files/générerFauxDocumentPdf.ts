import { PDFDocument, type PDFFont, StandardFonts } from 'pdf-lib';

export type GénérerFauxDocumentPdfProps = {
  titre: string;
  sousTitre: string;
  contenu: string;
};

export const générerFauxDocumentPdf = async ({
  titre,
  sousTitre,
  contenu,
}: GénérerFauxDocumentPdfProps) => {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage();

  const textSize = 14;
  const titleTextSize = 20;
  const marginX = 50;
  const marginTop = 160;

  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaObliqueFont = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  // Start drawing from the top with margin
  let startY = page.getHeight() - marginTop;

  type DrawProps = {
    font?: PDFFont;
    size?: number;
    position?: 'left' | 'center';
  };
  const drawText = (
    text: string,
    { font = helveticaFont, size = textSize, position = 'left' }: DrawProps = {},
  ) => {
    const textWidth = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: position === 'center' ? Math.max(marginX, page.getWidth() / 2 - textWidth / 2) : marginX,
      y: startY,
      size,
      font,
    });
    // Move down for the next line
    startY -= size + 10;
  };

  drawText('Document automatiquement généré', {
    position: 'center',
    font: helveticaObliqueFont,
    size: titleTextSize * 0.6,
  });
  drawText(titre, {
    position: 'center',
    size: titleTextSize,
  });
  drawText(sousTitre, {
    position: 'center',
    size: titleTextSize * 0.8,
  });

  for (const line of contenu.split('\n')) {
    drawText(line);
  }

  const pdfBytes = await pdfDoc.save();
  return new Blob([new Uint8Array(pdfBytes)], {
    type: 'application/pdf',
  }).stream();
};
