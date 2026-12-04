# language: fr
@période
Fonctionnalité: Importer une période

    Scénario: Un utilisateur DGEC importe une période
        Etant donné une période avec des candidats à importer
        Quand la DGEC initie l'import d'une période
        Alors la période devrait être consultable
        Et les candidatures de la période importée devraient être consultables
        Et un email a été envoyé à l'utilisateur dgec avec :
            | sujet | Potentiel - Import de la période .* de l'appel d'offres .* |
            | url   | https://potentiel.beta.gouv.fr                             |

    Scénario: Un utilisateur DGEC importe une période avec candidature invalide
        Etant donné une période avec une candidature invalide à importer
        Quand la DGEC initie l'import d'une période
        Alors la période devrait être consultable
        Et les candidatures de la période importée devraient être consultables
        Et les candidatures invalides ne devraient pas être consultables

    Scénario: Un utilisateur DGEC réimporte une période déjà importée
        Etant donné une période avec des candidats à importer
        Et une période importée
        Quand la DGEC initie l'import d'une période
        Alors la période devrait être consultable

    Scénario: Impossible d'initier un import si un import est déjà en cours
        Etant donné une période avec des candidats à importer
        Et un import de période initié en erreur
        Quand la DGEC initie l'import d'une période
        Alors la DGEC devrait être informé que "Un import a déjà été initié"