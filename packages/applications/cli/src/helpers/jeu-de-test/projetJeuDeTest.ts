import { DateTime } from '@potentiel-domain/common';
import type { Candidature, Lauréat } from '@potentiel-domain/projet';

export type RaccordementJeuDeTest = {
  référence: string;
  dateDemandeComplète: DateTime.RawType;
  dateMiseEnService?: DateTime.RawType;
};

export type AchèvementJeuDeTest = {
  initiéLe: DateTime.RawType;
  dateAchèvement?: DateTime.RawType;
};

export type ProjetJeuDeTest = {
  numéroCRE: string;
  appelOffre: string;
  période: string;
  famille?: string;
  casCouvert: string;
  dépôt: Partial<Candidature.Dépôt.RawType> & Pick<Candidature.Dépôt.RawType, 'localité'>;
  détails?: Record<string, string>;
  typeReprésentantLégal?: Exclude<
    Lauréat.ReprésentantLégal.TypeReprésentantLégal.RawType,
    'inconnu'
  >;
  raccordements?: Array<RaccordementJeuDeTest>;
  puissanceModifiée?: number;
  achèvement?: AchèvementJeuDeTest;
  abandon?: 'demandé' | 'accordé';
};

type IlYAProps = {
  mois?: number;
  jours?: number;
};

export const ilYA = ({ mois = 0, jours = 0 }: IlYAProps): DateTime.RawType =>
  DateTime.now().retirerNombreDeMois(mois).retirerNombreDeJours(jours).formatter();
