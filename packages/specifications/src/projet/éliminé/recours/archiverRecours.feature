# language: fr
@recours
Fonctionnalité: Archiver et désarchiver une demande de recours

    Contexte:
        Etant donné le projet éliminé "Du boulodrome de Marseille" avec :
            | appel d'offres | PPE2 - ZNI |

    Plan du scénario: Une demande non traitée peut être archivée puis désarchivée
        Etant donné une demande de recours <état> pour le projet éliminé
        Quand la <acteur> archive la demande de recours
        Alors la demande de recours a le statut archivé
        Et l'historique du recours contient l'archivage par la <acteur>
        Et aucun email n'a été envoyé au porteur
        Quand la <autre acteur> désarchive la demande de recours
        Alors la demande de recours a le statut demandé
        Et l'historique du recours contient le désarchivage par la <autre acteur>
        Et aucun email n'a été envoyé au porteur

        Exemples:
            | état           | acteur | autre acteur |
            | en cours       | dgec   | dreal        |
            | en instruction | dreal  | dgec         |

    Scénario: Impossible d'archiver une demande déjà archivée
        Etant donné une demande de recours en cours pour le projet éliminé
        Quand la dgec archive la demande de recours
        Et la dreal archive la demande de recours
        Alors la dreal devrait être informé que "La demande de recours est déjà archivée"

    Scénario: Impossible de désarchiver une demande non archivée
        Etant donné une demande de recours en cours pour le projet éliminé
        Quand la dgec désarchive la demande de recours
        Alors la dgec devrait être informé que "La demande de recours n'est pas archivée"

    Plan du scénario: Impossible d'archiver une demande traitée
        Etant donné une demande de recours <état> pour le projet éliminé
        Quand la dreal archive la demande de recours
        Alors la dreal devrait être informé que "La demande de recours n'est pas en cours"

        Exemples:
            | état     |
            | accordée |
            | annulée  |
            | rejetée  |

    Scénario: Impossible d'archiver une autre demande
        Etant donné une demande de recours en cours pour le projet éliminé
        Quand la dgec archive une autre demande de recours
        Alors la dgec devrait être informé que "La demande de recours n'est pas en cours"

    Scénario: Une nouvelle demande peut être déposée après archivage
        Etant donné une demande de recours en cours pour le projet éliminé
        Quand la dgec archive la demande de recours
        Et le porteur demande le recours pour le projet éliminé
        Alors le recours du projet éliminé devrait être de nouveau demandé
        Et la précédente demande de recours a le statut archivé

    Scénario: Impossible de désarchiver si une autre demande est en cours
        Etant donné une demande de recours en cours pour le projet éliminé
        Quand la dgec archive la demande de recours
        Et le porteur demande le recours pour le projet éliminé
        Et la dgec désarchive la précédente demande de recours
        Alors la dgec devrait être informé que "Un autre recours est déjà en cours"

    Scénario: Une demande précédente peut être désarchivée après le rejet du nouveau recours
        Etant donné une demande de recours en cours pour le projet éliminé
        Quand la dgec archive la demande de recours
        Et le porteur demande le recours pour le projet éliminé
        Et la dgec rejette le recours pour le projet éliminé
        Et la dgec désarchive la précédente demande de recours
        Alors la précédente demande de recours a le statut demandé

    Scénario: Les statistiques des recours à instruire excluent les demandes archivées
        Etant donné une demande de recours en cours pour le projet éliminé
        Alors la dgec a 1 recours à instruire
        Quand la dgec archive la demande de recours
        Alors la dgec a 0 recours à instruire
        Quand la dgec désarchive la demande de recours
        Alors la dgec a 1 recours à instruire
