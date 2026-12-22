import { mediator } from 'mediateur';
import type { Metadata } from 'next';

import { CahierDesCharges, type Candidature, type Lauréat } from '@potentiel-domain/projet';
import { Option } from '@potentiel-libraries/monads';

import { getCandidature, getPériodeAppelOffres } from '@/app/_helpers';
import { decodeParameter } from '@/utils/decodeParameter';
import type { IdentifiantParameter } from '@/utils/identifiantParameter';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { withUtilisateur } from '@/utils/withUtilisateur';
import {
  CorrigerCandidaturePage,
  type CorrigerCandidaturePageProps,
} from './CorrigerCandidature.page';

type PageProps = IdentifiantParameter;

export const metadata: Metadata = { title: 'Corriger la candidature' };

export default async function Page(props0: PageProps) {
  const params = await props0.params;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      utilisateur.rôle.peutExécuterMessage<Candidature.CorrigerCandidatureUseCase>(
        'Candidature.UseCase.CorrigerCandidature',
      );

      const identifiantProjet = decodeParameter(params.identifiant);
      const candidature = await getCandidature(identifiantProjet);
      const lauréat = await mediator.send<Lauréat.ConsulterLauréatQuery>({
        type: 'Lauréat.Query.ConsulterLauréat',
        data: {
          identifiantProjet,
        },
      });

      const { appelOffres, période, famille } = await getPériodeAppelOffres(
        candidature.identifiantProjet.formatter(),
      );
      const cahierDesCharges = CahierDesCharges.bind({
        appelOffre: appelOffres,
        période,
        famille,
        technologie: candidature.technologie.type,
        cahierDesChargesModificatif: undefined,
      });

      const props = mapToProps(candidature, lauréat, cahierDesCharges);

      return (
        <CorrigerCandidaturePage
          candidature={props.candidature}
          aUneAttestation={props.aUneAttestation}
          estNotifiée={props.estNotifiée}
          estLauréat={props.estLauréat}
          champsSupplémentaires={props.champsSupplémentaires}
          unitéPuissance={props.unitéPuissance}
          typesActionnariatDisponibles={props.typesActionnariatDisponibles}
          typesGarantiesFinancièresDisponibles={props.typesGarantiesFinancièresDisponibles}
          volumeRéservéDisponible={props.volumeRéservéDisponible}
        />
      );
    }),
  );
}

type MapToProps = (
  candidature: Candidature.ConsulterCandidatureReadModel,
  lauréat: Option.Type<Lauréat.ConsulterLauréatReadModel>,
  cahierDesCharges: CahierDesCharges.ValueType,
) => CorrigerCandidaturePageProps;

const mapToProps: MapToProps = (candidature, lauréat, cahierDesCharges) => ({
  candidature: {
    identifiantProjet: candidature.identifiantProjet.formatter(),

    statut: candidature.instruction.statut.formatter(),
    volumeRéservé: candidature.volumeRéservé,
    noteTotale: candidature.instruction.noteTotale,
    motifElimination: candidature.instruction.motifÉlimination,

    nomProjet: candidature.dépôt.nomProjet,
    nomCandidat: candidature.dépôt.nomCandidat,
    nomReprésentantLégal: candidature.dépôt.nomReprésentantLégal,
    emailContact: candidature.dépôt.emailContact.formatter(),
    puissance: candidature.dépôt.puissance,
    prixReference: candidature.dépôt.prixReference,
    sociétéMère: candidature.dépôt.sociétéMère,
    puissanceALaPointe: candidature.dépôt.puissanceALaPointe,
    evaluationCarboneSimplifiée: candidature.dépôt.evaluationCarboneSimplifiée,
    actionnariat: candidature.dépôt.actionnariat?.formatter(),
    adresse1: candidature.dépôt.localité.adresse1,
    adresse2: candidature.dépôt.localité.adresse2,
    codePostal: candidature.dépôt.localité.codePostal,
    commune: candidature.dépôt.localité.commune,
    département: candidature.dépôt.localité.département,
    région: candidature.dépôt.localité.région,
    technologie: candidature.dépôt.technologie.formatter(),
    typeGarantiesFinancières: candidature.dépôt.garantiesFinancières?.type.type,
    dateÉchéanceGf: candidature.dépôt.garantiesFinancières?.estAvecDateÉchéance()
      ? candidature.dépôt.garantiesFinancières.dateÉchéance?.formatter()
      : undefined,
    dateConstitutionGf: candidature.dépôt.garantiesFinancières?.estConstitué()
      ? candidature.dépôt.garantiesFinancières?.constitution?.date?.formatter()
      : undefined,
    coefficientKChoisi: candidature.dépôt.coefficientKChoisi,
    puissanceDeSite: candidature.dépôt.puissanceDeSite,
    numéroDAutorisation: candidature.dépôt.autorisation?.numéro
      ? candidature.dépôt.autorisation.numéro
      : undefined,
    dateDAutorisation: candidature.dépôt.autorisation?.date
      ? candidature.dépôt.autorisation.date.formatter()
      : undefined,
    typeDAutorisation: candidature.dépôt.autorisation?.type
      ? candidature.dépôt.autorisation.type.formatter()
      : undefined,
    installateur: candidature.dépôt.installateur,
    coordonnées: candidature.dépôt.coordonnées?.formatterDecimal(),
    siret: candidature.dépôt.numéroIdentification
      ? candidature.dépôt.numéroIdentification.formatter().siret
      : undefined,
  },
  estNotifiée: !!candidature.notification,
  aUneAttestation: !!candidature.notification?.attestation,
  estLauréat: Option.isSome(lauréat),
  unitéPuissance: candidature.unitéPuissance.formatter(),
  champsSupplémentaires: cahierDesCharges.getChampsSupplémentaires(),
  typesActionnariatDisponibles: cahierDesCharges.getTypesActionnariat(),
  typesGarantiesFinancièresDisponibles:
    cahierDesCharges.appelOffre.garantiesFinancières.typeGarantiesFinancièresDisponibles,
  volumeRéservéDisponible: !!cahierDesCharges.période.volumeRéservé,
});
