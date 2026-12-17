# language: fr
@recours
Fonctionnalité: Archiver et désarchiver une demande de recours

    Contexte:
        Etant donné le projet éliminé "Du boulodrome de Marseille" avec :
            | appel d'offres | PPE2 - ZNI |

    Plan du scénario: Une demande non traitée peut être archivée puis désarchivée
        Etant donné une demande de recours <état> pour le projet éliminé
        Quand la dgec archive la demande de recours
        Alors la demande de recours a le statut archivé
        Et l'historique du recours contient l'archivage par la dgec
        Et aucun email n'a été envoyé au porteur
        Quand la dgec désarchive la demande de recours
        Alors la demande de recours a le statut <statut restauré>
        Et l'instruction de la demande de recours est conservée
        Et l'historique du recours contient le désarchivage par la dgec
        Et aucun email n'a été envoyé au porteur

        Exemples:
            | état           | statut restauré |
            | en cours       | demandé         |
            | en instruction | en-instruction  |

    Scénario: Une nouvelle demande peut être déposée après archivage
        Etant donné une demande de recours archivée pour le projet éliminé
        Quand le porteur demande le recours pour le projet éliminé
        Alors le recours du projet éliminé devrait être de nouveau demandé
        Et la précédente demande de recours a le statut archivé

    Scénario: Seule la dernière demande est désarchivée
        Etant donné une demande de recours archivée pour le projet éliminé
        Et une nouvelle demande de recours archivée pour le projet éliminé
        Quand la dgec désarchive la demande de recours
        Alors la demande de recours a le statut demandé
        Et la précédente demande de recours a le statut archivé

    Scénario: Une nouvelle demande ne reprend pas l'instruction d'une demande archivée
        Etant donné une demande de recours en instruction pour le projet éliminé
        Et la dgec archive la demande de recours
        Et une nouvelle demande de recours en cours pour le projet éliminé
        Quand la dgec passe en instruction le recours pour le projet éliminé
        Alors la demande de recours du projet éliminé devrait être en instruction


    Scénario: Les statistiques des recours à instruire excluent les demandes archivées
        Etant donné une demande de recours en cours pour le projet éliminé
        Alors la dgec a 1 recours à instruire
        Quand la dgec archive la demande de recours
        Alors la dgec a 0 recours à instruire
        Quand la dgec désarchive la demande de recours
        Alors la dgec a 1 recours à instruire

    Scénario: Impossible d'archiver une demande déjà archivée
        Etant donné une demande de recours archivée pour le projet éliminé
        Quand la dgec archive la demande de recours
        Alors la dgec devrait être informé que "La demande de recours est déjà archivée"

    Scénario: Impossible de désarchiver une demande non archivée
        Etant donné une demande de recours en cours pour le projet éliminé
        Quand la dgec désarchive la demande de recours
        Alors la dgec devrait être informé que "La demande de recours n'est pas archivée"

    Plan du scénario: Impossible d'archiver une demande traitée
        Etant donné une demande de recours <état> pour le projet éliminé
        Quand la dgec archive la demande de recours
        Alors la dgec devrait être informé que "La demande de recours n'est pas en cours"

        Exemples:
            | état     |
            | accordée |
            | annulée  |
            | rejetée  |

    Scénario: Impossible de désarchiver si une nouvelle demande est en cours
        Etant donné une demande de recours archivée pour le projet éliminé
        Quand le porteur demande le recours pour le projet éliminé
        Et la dgec désarchive la demande de recours
        Alors la dgec devrait être informé que "La demande de recours n'est pas archivée"
        Et la précédente demande de recours a le statut archivé

    Scénario: Impossible de désarchiver après le rejet d'une nouvelle demande
        Etant donné une demande de recours archivée pour le projet éliminé
        Et une nouvelle demande de recours rejetée pour le projet éliminé
        Quand la dgec désarchive la demande de recours
        Alors la dgec devrait être informé que "La demande de recours n'est pas archivée"
        Et la précédente demande de recours a le statut archivé

