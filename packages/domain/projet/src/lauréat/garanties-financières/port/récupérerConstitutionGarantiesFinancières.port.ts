import type { DateTime } from '@potentiel-domain/common';

import type { IdentifiantProjet } from '#projet';

export type RécupererConstitutionGarantiesFinancièresPort = (
  identifiantProjet: IdentifiantProjet.ValueType,
) => Promise<
  | {
      dateConstitution: DateTime.RawType;
      attestation: {
        content: ReadableStream;
        format: string;
      };
    }
  | undefined
>;
