import {
  InvalidOperationError,
  type PlainType,
  type ReadonlyValueType,
} from '@potentiel-domain/core';

export const types = [
  'autorisation-d-urbanisme',
  'permis-de-construire',
  'déclaration-préalable-de-travaux',
  'ICPE',
  'autorisation-environnementale',
] as const;
export type RawType = (typeof types)[number];

export type ValueType<T extends RawType = RawType> = ReadonlyValueType<{
  type: T;
  formatter(): T;
}>;

export const bind = <T extends RawType = RawType>({ type }: PlainType<ValueType>): ValueType<T> => {
  estValide(type);
  return {
    type: type as T,
    formatter() {
      return this.type as T;
    },
    estÉgaleÀ(type: ValueType) {
      return this.type === type.type;
    },
  };
};

export const convertirEnValueType = <T extends RawType = RawType>(type: string): ValueType<T> => {
  estValide(type);
  return bind({ type });
};

function estValide(value: string): asserts value is RawType {
  const isValid = (types as readonly string[]).includes(value);

  if (!isValid) {
    throw new TypeAutorisationInvalideError(value);
  }
}

export const autorisationDUrbanisme = convertirEnValueType<'autorisation-d-urbanisme'>(
  'autorisation-d-urbanisme',
);
export const autorisationEnvironnementale = convertirEnValueType<'autorisation-environnementale'>(
  'autorisation-environnementale',
);
export const permisDeConstruire =
  convertirEnValueType<'permis-de-construire'>('permis-de-construire');
export const déclarationPréalableDeTravaux =
  convertirEnValueType<'déclaration-préalable-de-travaux'>('déclaration-préalable-de-travaux');
export const icpe = convertirEnValueType<'ICPE'>('ICPE');

class TypeAutorisationInvalideError extends InvalidOperationError {
  constructor(value: string) {
    super(`Le type d'autorisation ne correspond à aucune valeur connue`, {
      value,
    });
  }
}
