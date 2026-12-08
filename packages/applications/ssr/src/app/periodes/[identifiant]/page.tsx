import { mediator } from 'mediateur';
import type { Metadata, ResolvingMetadata } from 'next';
import { notFound } from 'next/navigation';

import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { Période } from '@potentiel-domain/periode';
import { IdentifiantProjet } from '@potentiel-domain/projet';
import type { Utilisateur } from '@potentiel-domain/utilisateur';
import { Option } from '@potentiel-libraries/monads';

import { Refresh } from '@/components/atoms/Refresh';
import { decodeParameter } from '@/utils/decodeParameter';
import type { IdentifiantParameter } from '@/utils/identifiantParameter';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { getCandidaturesStatsForPériode } from '../helpers/getCandidaturesStatsForPériode';
import { type DétailPériodePageProps, DétailsPériodePage } from './DétailsPériode.page';

export async function generateMetadata(
  props: IdentifiantParameter,
  _: ResolvingMetadata,
): Promise<Metadata> {
  const params = await props.params;
  try {
    const identifiantPériode = decodeParameter(params.identifiant);

    return {
      title: {
        template: `%s - Période ${identifiantPériode} | Potentiel`,
        default: `Période ${identifiantPériode} | Potentiel`,
      },
    };
  } catch {
    return {};
  }
}

type PageProps = IdentifiantParameter;

export default async function Page(props: PageProps) {
  const params = await props.params;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const identifiantPériode = decodeParameter(params.identifiant);
      const { appelOffre } = Période.IdentifiantPériode.convertirEnValueType(identifiantPériode);
      const période = await mediator.send<Période.ConsulterPériodeQuery>({
        type: 'Période.Query.ConsulterPériode',
        data: {
          identifiantPériodeValue: identifiantPériode,
        },
      });
      if (Option.isNone(période)) {
        return notFound();
      }

      const appelOffres = await mediator.send<AppelOffre.ConsulterAppelOffreQuery>({
        type: 'AppelOffre.Query.ConsulterAppelOffre',
        data: {
          identifiantAppelOffre: appelOffre,
        },
      });
      if (Option.isNone(appelOffres)) {
        return notFound();
      }

      const props = await mapToProps({ période, utilisateur, appelOffres });
      const estImportEnCours = période.statutPériode.estImportInitié();

      return (
        <>
          <Refresh enabled={estImportEnCours} />
          <DétailsPériodePage {...props} />
        </>
      );
    }),
  );
}

type MapToProps = (args: {
  période: Période.ConsulterPériodeReadModel;
  utilisateur: Utilisateur.ValueType;
  appelOffres: AppelOffre.AppelOffreReadModel;
}) => Promise<DétailPériodePageProps>;

const mapToProps: MapToProps = async ({ période, utilisateur, appelOffres }) => {
  const estNotifiée = période.statutPériode.estNotifiée();
  const compteCandidats = await getCandidaturesStatsForPériode(
    période.identifiantPériode.appelOffre,
    période.identifiantPériode.période,
    estNotifiée,
  );
  const détailPériode = appelOffres.periodes.find(
    (p) => p.id === période.identifiantPériode.période,
  );

  if (!détailPériode) {
    return notFound();
  }

  return {
    appelOffresId: période.identifiantPériode.appelOffre,
    périodeId: période.identifiantPériode.période,
    statut: période.statutPériode.formatter(),
    afficherLienSynthèse: compteCandidats.tous.total > 0,
    importéLe: période.importéeLe?.formatter(),
    importéPar: période.importéePar?.formatter(),
    notifiéLe: estNotifiée ? période.notifiéeLe?.formatter() : undefined,
    notifiéPar: estNotifiée ? période.notifiéePar?.formatter() : undefined,
    peutÊtreNotifiée:
      utilisateur.rôle.aLaPermission('période.notifier') &&
      !période.statutPériode.estImportInitié() &&
      (estNotifiée
        ? !!compteCandidats.restantsÀNotifierAprèsNotification?.total
        : !!compteCandidats.tous.total),
    compteCandidats: compteCandidats,
    typeImport: détailPériode.typeImport,
    projetsEnErreur: période.projetsEnErreur.map(
      (p) => IdentifiantProjet.convertirEnValueType(p).numéroCRE,
    ),
    estPartiellementNotifiée: !!compteCandidats.restantsÀNotifierAprèsNotification?.total,
    référenceJoue: détailPériode.cahierDesCharges.référence,
    lienCahierDesCharges: appelOffres.cahiersDesChargesUrl,
    puissanceAppelée: détailPériode.puissanceAppelée.toString(),
    unitéPuissance:
      typeof appelOffres.unitePuissance === 'string' ? appelOffres.unitePuissance : 'MW(c)',
    utilisateurÀInitiélImport: !!période.importInitiéPar?.estÉgaleÀ(
      utilisateur.identifiantUtilisateur,
    ),
  };
};
