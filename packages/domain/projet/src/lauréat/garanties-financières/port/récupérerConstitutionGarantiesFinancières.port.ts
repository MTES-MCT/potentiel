import type { IdentifiantProjet } from '#projet';

export type RécupererConstitutionGarantiesFinancièresPort = (props: {
  identifiantProjet: IdentifiantProjet.ValueType;
  fichiers: {
    url: string;
    contentType: string;
  }[];
}) => Promise<
  | {
      attestation: {
        content: ReadableStream;
        format: string;
      };
    }
  | undefined
>;
