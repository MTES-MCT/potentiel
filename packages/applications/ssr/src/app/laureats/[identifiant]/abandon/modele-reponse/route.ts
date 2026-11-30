import {
  formatDateForDocument,
  ModèleRéponseSignée,
} from '@potentiel-applications/document-builder';
import { IdentifiantProjet } from '@potentiel-domain/projet';
import { AccèsFonctionnalitéRefuséError } from '@potentiel-domain/utilisateur';

import { getCahierDesCharges, getLauréatInfos } from '@/app/_helpers';
import { apiAction } from '@/utils/apiAction';
import { decodeParameter } from '@/utils/decodeParameter';
import { getDocxDocumentHeader } from '@/utils/modèle-document/getDocxDocumentHeader';
import { getEnCopies } from '@/utils/modèle-document/getEnCopies';
import { mapLauréatToModèleRéponsePayload } from '@/utils/modèle-document/mapToModèleRéponsePayload';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { getGarantiesFinancières } from '../../_helpers';
import {
  getDemandeAbandonEnCours,
  getPuissanceInfos,
  getReprésentantLégalInfos,
} from '../../_helpers/getLauréat';

export const GET = async (
  request: Request,
  ctx: RouteContext<'/laureats/[identifiant]/abandon/modele-reponse'>,
) =>
  apiAction(() =>
    withUtilisateur(async (utilisateur) => {
      if (!utilisateur.rôle.aLaPermission('abandon.accorder')) {
        throw new AccèsFonctionnalitéRefuséError('abandon.accorder', utilisateur.rôle.nom);
      }

      if (!utilisateur.rôle.aLaPermission('abandon.rejeter')) {
        throw new AccèsFonctionnalitéRefuséError('abandon.rejeter', utilisateur.rôle.nom);
      }

      if (!utilisateur.rôle.aLaPermission('abandon.demander-confirmation')) {
        throw new AccèsFonctionnalitéRefuséError(
          'abandon.demander-confirmation',
          utilisateur.rôle.nom,
        );
      }

      const { identifiant } = await ctx.params;

      const url = new URL(request.url);
      const status = url.searchParams.get('status');
      const avecMainlevée = url.searchParams.get('mainlevee') === 'true';

      const identifiantProjet = decodeParameter(identifiant);
      const abandon = await getDemandeAbandonEnCours(identifiantProjet);

      const lauréat = await getLauréatInfos(identifiantProjet);
      const puissance = await getPuissanceInfos(identifiantProjet);
      const représentantLégal = await getReprésentantLégalInfos(identifiantProjet);
      const cahierDesCharges = await getCahierDesCharges(identifiantProjet);
      const garantiesFinancières = await getGarantiesFinancières(
        IdentifiantProjet.convertirEnValueType(identifiantProjet).formatter(),
      );

      const { logoDrealInstructrice, data } = mapLauréatToModèleRéponsePayload({
        identifiantProjet,
        lauréat,
        puissance,
        représentantLégal,
        appelOffres: cahierDesCharges.appelOffre,
        période: cahierDesCharges.période,
        famille: cahierDesCharges.famille,
        utilisateur,
      });

      const dispositionCDC = cahierDesCharges.getDonnéesCourriersRéponse('abandon');

      const dataCommunes = {
        ...data,
        dateDemande: formatDateForDocument(abandon.demande.demandéLe.date),
        justificationDemande: abandon.demande.raison,
        contenuParagrapheAbandon: dispositionCDC.dispositions,
        referenceParagrapheAbandon: dispositionCDC.référenceParagraphe,
        enCopies: getEnCopies(lauréat.localité.région),
      };

      const modèleRéponse: ModèleRéponseSignée.ModèleRéponseParType =
        status === 'confirmation-demandée'
          ? {
              type: 'abandon-avec-confirmation-demandée',
              data: dataCommunes,
            }
          : {
              type: 'abandon',
              data: {
                ...dataCommunes,
                status: abandon.statut.statut,
                aprèsConfirmation: !!abandon.demande.confirmation?.confirméLe,
                avecDemandeConfirmation: !!abandon.demande.confirmation?.demandéeLe,
                dateConfirmation: formatDateForDocument(
                  abandon.demande.confirmation?.confirméLe?.date,
                ),
                dateDemandeConfirmation: formatDateForDocument(
                  abandon.demande.confirmation?.demandéeLe.date,
                ),
                avecAccordMainlevee: avecMainlevée ? 'yes' : '',
                dateConstitutionGarantiesFinancieres: formatDateForDocument(
                  garantiesFinancières.actuelles?.garantiesFinancières.constitution?.date.date,
                ),
              },
            };

      const { type } = modèleRéponse;
      const content = await ModèleRéponseSignée.générerModèleRéponseAdapter({
        ...modèleRéponse,
        logoDrealInstructrice,
      });

      return new Response(content, {
        headers: getDocxDocumentHeader({ identifiantProjet, nomProjet: lauréat.nomProjet, type }),
      });
    }),
  );
