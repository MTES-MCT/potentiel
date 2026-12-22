# language: fr
@recours
Fonctionnalité: Archiver  une demande de recours

    Contexte:
        Etant donné le projet éliminé "Du boulodrome de Marseille" avec :
            | appel d'offres | PPE2 - ZNI |

    Scénario: Une demande non traitée peut être archivée
        Etant donné une demande de recours en cours pour le projet éliminé
        Quand la dgec archive le recours pour le projet éliminé
        Alors le recours du projet éliminé devrait être archivé
        Et aucun email n'a été envoyé au porteur

    Scénario: Une demande en instruction peut être archivée
        Etant donné une demande de recours en instruction pour le projet éliminé
        Quand la dgec archive le recours pour le projet éliminé
        Alors le recours du projet éliminé devrait être archivé
        Et aucun email n'a été envoyé au porteur

    Scénario: Une nouvelle demande peut être déposée après archivage
        Etant donné une demande de recours archivée pour le projet éliminé
        Et le porteur demande un nouveau recours pour le projet éliminé
        Quand le recours du projet éliminé devrait être demandé
        Et la précédente demande de recours devrait rester archivée

    Scénario: Les statistiques des recours à instruire excluent les demandes archivées
        Etant donné une demande de recours en cours pour le projet éliminé
        Alors la dgec a 1 recours à instruire
        Quand la dgec archive le recours pour le projet éliminé
        Alors la dgec a 0 recours à instruire

    Scénario: Impossible d'archiver une demande déjà archivée
        Etant donné une demande de recours archivée pour le projet éliminé
        Quand la dgec archive le recours pour le projet éliminé
        Alors la dgec devrait être informé que "La demande de recours est déjà archivée"

    Plan du scénario: Impossible d'archiver une demande traitée
        Etant donné une demande de recours <état> pour le projet éliminé
        Quand la dgec archive le recours pour le projet éliminé
        Alors la dgec devrait être informé que "La demande de recours n'est pas en cours"

        Exemples:
            | état     |
            | accordée |
            | annulée  |
            | rejetée  |

