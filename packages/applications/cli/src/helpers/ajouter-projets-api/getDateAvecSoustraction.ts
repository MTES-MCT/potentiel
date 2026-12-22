import { DateTime } from '@potentiel-domain/common';

type GetDateAvecSoustractionProps = {
  mois?: number;
  jours?: number;
};

export const getDateAvecSoustraction = ({ mois = 0, jours = 0 }: GetDateAvecSoustractionProps) =>
  DateTime.now().retirerNombreDeMois(mois).retirerNombreDeJours(jours).formatter();
