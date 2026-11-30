import Contract from '@codegouvfr/react-dsfr/picto/Contract';

import { AppelOffre } from '@potentiel-domain/appel-offre';

import { isFeatureEnabled } from '@/app/_helpers/getFeatureFlag';
import {
  getNombreDemandesÀInstruire,
  type NombreDemandesÀInstruire,
} from '@/app/_helpers/getNombreDemandesÀInstruire';
import { Section } from '@/components/atoms/section/Section';
import { SectionWithErrorHandling } from '@/components/atoms/section/SectionWithErrorHandling';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { getNombreDeGarantiesFinancièresÀInstruire } from '../_helpers/getNombreDeGarantiesFinancièresÀInstruire';
import { DemandesDétails } from './Demandes.détails';

const commonSectionTitle = 'Demandes à instruire';

export const DemandesSection = () =>
  SectionWithErrorHandling(
    withUtilisateur(async (utilisateur) => {
      const autorité = utilisateur.estDreal() ? 'dreal' : 'dgec';

      const [nombreDemandesÀInstruire, nombreGarantiesFinancièresÀInstruire] = await Promise.all([
        getNombreDemandesÀInstruire(
          utilisateur.identifiantUtilisateur.email,
          autorité,
          utilisateur.filtres,
        ),
        utilisateur.estDreal()
          ? getNombreDeGarantiesFinancièresÀInstruire(
              utilisateur.identifiantUtilisateur.email,
              utilisateur.filtres,
            )
          : undefined,
      ]);

      const demandes = mapDemandesToDemandesDétails(nombreDemandesÀInstruire);

      const allFilters = {
        technologie: AppelOffre.technologies.map((t) => t),
        cycle: AppelOffre.cycles.map((t) => t),
      };

      const showFilter = isFeatureEnabled('filtres');

      return (
        <Section
          title={utilisateur.estDreal() ? 'À instruire' : commonSectionTitle}
          picto={<Contract color="yellow-moutarde" fontSize="large" />}
          className="border-none"
          filters={
            showFilter
              ? {
                  userFilters: utilisateur.filtres ?? allFilters,
                }
              : undefined
          }
        >
          <DemandesDétails
            demandes={demandes}
            garantiesFinancières={nombreGarantiesFinancièresÀInstruire}
            autorité={autorité}
            userFilters={utilisateur.filtres}
          />
        </Section>
      );
    }),
    commonSectionTitle,
  );

const mapDemandesToDemandesDétails = (demandes: Array<NombreDemandesÀInstruire>) =>
  demandes.sort((a, b) => a.domain.localeCompare(b.domain));
