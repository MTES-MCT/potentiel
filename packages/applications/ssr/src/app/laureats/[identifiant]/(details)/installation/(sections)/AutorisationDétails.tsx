import type { PlainType } from '@potentiel-domain/core';
import type { Lauréat } from '@potentiel-domain/projet';

import { getTypeAutorisationLabel } from '@/app/candidatures/_helpers';
import type { ChampAvecAction } from '@/app/laureats/[identifiant]/_helpers';
import { Champ } from '@/components/atoms/section/Champ';

export type AutorisationDétailsProps = ChampAvecAction<
  PlainType<Lauréat.ConsulterLauréatReadModel['autorisation']>
>;

export const AutorisationDétails = ({ value }: AutorisationDétailsProps) =>
  value ? (
    <>
      <Champ label="Type d'autorisation" text={getTypeAutorisationLabel(value.type.type)} />
      <Champ label="Numéro" text={value.numéro} />
      <Champ label="Date d'obtention" date={value.date.date} />
    </>
  ) : (
    <div>Champ non renseigné</div>
  );
