import type { AbstractFixture } from '../fixture.js';
import type { PotentielWorld } from '../potentiel.world.js';

export type FixtureProps<Fixture extends AbstractFixture<unknown>> = {
  -readonly [Key in keyof NonNullable<Parameters<Fixture['créer']>[0]>]: NonNullable<
    Parameters<Fixture['créer']>[0]
  >[Key];
};

type MakeOptional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type StepHelper<
  Fixture extends AbstractFixture<unknown>,
  // biome-ignore lint/complexity/noBannedTypes: defaulting to {} is safe for ExtraProps
  ExtraProps extends {} = {},
  OptionalProps extends keyof FixtureProps<Fixture> = never,
> = (
  world: PotentielWorld,
  props: MakeOptional<FixtureProps<Fixture> & ExtraProps, OptionalProps>,
) => Promise<void>;
