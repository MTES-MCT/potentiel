# language: fr
@recours
Fonctionnalité: Annuler la demande de recours d'un projet éliminé

    Contexte:
        Etant donné le projet éliminé legacy "Du boulodrome de Marseille" avec :
            | appel d'offres | PPE2 - Neutre |

    Scénario: Un porteur annule le recours d'un projet éliminé
        Etant donné une demande de recours en cours pour le projet éliminé
        Quand le porteur annule le recours pour le projet éliminé
        Alors le recours du projet éliminé devrait être annulé
        Et un email a été envoyé à la dgec avec :
            | sujet      | Potentiel - Du boulodrome de Marseille - Recours annulé |
            | nom_projet | Du boulodrome de Marseille                              |
            | url        | https://potentiel.beta.gouv.fr/elimines/.*/recours      |
        Et un email a été envoyé au porteur avec :
            | sujet      | Potentiel - Du boulodrome de Marseille - Recours annulé |
            | nom_projet | Du boulodrome de Marseille                              |
            | url        | https://potentiel.beta.gouv.fr/elimines/.*/recours      |

    Scénario: Un porteur annule le recours en instruction d'un projet éliminé
        Etant donné une demande de recours en instruction pour le projet éliminé
        Quand le porteur annule le recours pour le projet éliminé
        Alors le recours du projet éliminé devrait être annulé

    Scénario: Impossible d'annuler le recours d'un projet éliminé si le recours a déjà été accordé
        Etant donné une demande de recours accordée pour le projet éliminé
        Quand le porteur annule le recours pour le projet éliminé
        Alors le porteur devrait être informé que "Le recours a déjà été accordé"

    Scénario: Impossible d'annuler le recours d'un projet éliminé si aucun recours n'a été demandé
        Quand le porteur annule le recours pour le projet éliminé
        Alors le porteur devrait être informé que "Aucun recours n'est en cours"

    Scénario: Impossible d'annuler le recours d'un projet éliminé si le recours a déjà été rejeté
        Etant donné une demande de recours rejetée pour le projet éliminé
        Quand le porteur annule le recours pour le projet éliminé
        Alors le porteur devrait être informé que "Le recours a déjà été rejeté"

    Scénario: Impossible d'annuler le recours d'un projet éliminé si le recours a déjà été annulée
        Etant donné une demande de recours annulée pour le projet éliminé
        Quand le porteur annule le recours pour le projet éliminé
        Alors le porteur devrait être informé que "Le recours a déjà été annulé"

    Scénario: Impossible d'annuler un recours archivé
        Etant donné une demande de recours archivée pour le projet éliminé
        Quand le porteur annule le recours pour le projet éliminé
        Alors le porteur devrait être informé que "La demande de recours est archivée"
        Et le recours du projet éliminé devrait être archivé
