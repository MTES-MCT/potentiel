# language: fr
@recours
Fonctionnalité: Passer la demande de recours d'un projet éliminé en instruction

    Contexte:
        Etant donné le projet éliminé "Du boulodrome de Marseille" avec :
            | appel d'offres | PPE2 - ZNI |

    Scénario: la dgec passe le recours d'un projet éliminé en instruction
        Etant donné une demande de recours en cours pour le projet éliminé
        Quand la dgec passe en instruction le recours pour le projet éliminé
        Alors le recours du projet éliminé devrait être en instruction
        Et un email a été envoyé au porteur avec :
            | sujet      | Potentiel - Du boulodrome de Marseille - Recours passé en instruction |
            | nom_projet | Du boulodrome de Marseille                                            |
            | url        | https://potentiel.beta.gouv.fr/elimines/.*/recours                    |

    Scénario: la dgec reprend l'instruction du recours du projet éliminé
        Etant donné une demande de recours en instruction pour le projet éliminé
        Quand un nouvel utilisateur dgec passe en instruction le recours pour le projet éliminé
        Alors le recours du projet éliminé devrait être en instruction

    Scénario: Une nouvelle demande ne reprend pas l'instruction d'une demande précédente
        Etant donné une demande de recours en instruction pour le projet éliminé
        Et <action> le recours pour le projet éliminé
        Et une nouvelle demande de recours en cours pour le projet éliminé
        Quand la dgec passe en instruction le recours pour le projet éliminé
        Alors le recours du projet éliminé devrait être en instruction
        Exemples:
            | action            |
            | la dgec rejette   |
            | le porteur annule |
            | la dgec archive   |

    Scénario: Impossible de passer le recours d'un projet éliminé en instruction si le recours a déjà été accordé
        Etant donné une demande de recours accordée pour le projet éliminé
        Quand la dgec passe en instruction le recours pour le projet éliminé
        Alors le DGEC validateur devrait être informé que "Le recours a déjà été accordé"

    Scénario: Impossible de passer le recours d'un projet éliminé en instruction si le recours a déjà été rejeté
        Etant donné une demande de recours rejetée pour le projet éliminé
        Quand la dgec passe en instruction le recours pour le projet éliminé
        Alors le DGEC validateur devrait être informé que "Le recours a déjà été rejeté"

    Scénario: Impossible de passer le recours d'un projet éliminé en instruction si aucun recours n'a été demandé
        Quand la dgec passe en instruction le recours pour le projet éliminé
        Alors le DGEC validateur devrait être informé que "Aucun recours n'est en cours"

    Scénario: Impossible de reprendre le recours d'un projet éliminé en instruction si on instruit déjà le recours
        Etant donné une demande de recours en instruction pour le projet éliminé
        Quand le même utilisateur dgec passe en instruction le recours pour le projet éliminé
        Alors le DGEC validateur devrait être informé que "Le recours est déjà en instruction avec le même utilisateur dgec"

    Scénario: Impossible de passer le recours d'un projet éliminé en instruction si le recours a déjà été annulé
        Etant donné une demande de recours annulée pour le projet éliminé
        Quand la dgec passe en instruction le recours pour le projet éliminé
        Alors la dgec devrait être informé que "Le recours a déjà été annulé"

    Scénario: Impossible de passer un recours archivé en instruction
        Etant donné une demande de recours archivée pour le projet éliminé
        Quand un nouvel utilisateur dgec passe en instruction le recours pour le projet éliminé
        Alors la dgec devrait être informé que "La demande de recours est archivée"
