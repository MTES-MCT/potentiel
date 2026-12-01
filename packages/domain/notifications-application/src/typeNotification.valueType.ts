import {
  InvalidOperationError,
  type PlainType,
  type ReadonlyValueType,
} from '@potentiel-domain/core';

export const types = ['changement'] as const;
export type RawType = (typeof types)[number];

export type ValueType<Type extends RawType = RawType> = ReadonlyValueType<{
  type: Type;
  estChangement: () => this is ValueType<'changement'>;
  formatter: () => Type;
}>;

export const bind = <Type extends RawType = RawType>({
  type,
}: PlainType<ValueType>): ValueType<Type> => {
  estValide(type);
  return {
    get type() {
      return type as Type;
    },
    estÉgaleÀ(valueType) {
      return this.type === valueType.type;
    },
    estChangement(): this is ValueType<'changement'> {
      return this.type === 'changement';
    },
    formatter() {
      return this.type;
    },
  };
};

export const convertirEnValueType = <Type extends RawType = RawType>(
  type: string,
): ValueType<Type> => {
  estValide(type);
  return bind<Type>({ type });
};

function estValide(value: string): asserts value is RawType {
  const isValid = types.includes(value as RawType);

  if (!isValid) {
    throw new TypeNotificationInvalideError(value);
  }
}

export const changement = convertirEnValueType<'changement'>('changement');

class TypeNotificationInvalideError extends InvalidOperationError {
  constructor(value: string) {
    super(`Le type de notification ne correspond à aucune valeur connue`, {
      value,
    });
  }
}
