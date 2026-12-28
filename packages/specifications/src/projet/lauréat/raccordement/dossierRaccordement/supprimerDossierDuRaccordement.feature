# language: fr
@raccordement
@dossier-raccordement
Fonctionnalité: Supprimer un dossier du raccordement d'un projet

    Contexte:
        Etant donné le gestionnaire de réseau "Enedis"
        Et le projet lauréat "Du boulodrome de Marseille"
        Et un cahier des charges permettant la modification du projet
        Et une demande complète de raccordement pour le projet lauréat
        Et un document proposition technique et financière pour le projet lauréat

    Scénario: Un porteur supprime un dossier du raccordement d'un projet avec plusieurs dossiers
        # Ajout d'un deuxième dossier pour s'assurer qu'il en reste un après suppression
        Etant donné une demande complète de raccordement pour le projet lauréat
        Quand le porteur supprime le dossier de raccordement pour le projet lauréat
        Alors le dossier ne devrait plus être consultable dans la liste des dossiers du raccordement pour le projet
        Et une tâche indiquant de "transmettre une référence de raccordement" n'est plus consultable dans la liste des tâches du porteur pour le projet

    Scénario: la dgec supprime un dossier du raccordement ayant une date de mise en service
        Etant donné une date de mise en service pour le dossier de raccordement du projet lauréat
        Quand la dgec supprime le dossier de raccordement pour le projet lauréat
        Alors le dossier ne devrait plus être consultable dans la liste des dossiers du raccordement pour le projet

    Scénario: la dgec supprime un dossier du raccordement pour un projet achevé
        Etant donné l'achèvement réel transmis pour le projet lauréat
        Quand la dgec supprime le dossier de raccordement pour le projet lauréat
        Alors le dossier ne devrait plus être consultable dans la liste des dossiers du raccordement pour le projet

    Scénario: Un porteur supprime le dernier dossier du raccordement d'un projet
        Quand le porteur supprime le dossier de raccordement pour le projet lauréat
        Alors le dossier ne devrait plus être consultable dans la liste des dossiers du raccordement pour le projet
        Et une tâche indiquant de "transmettre une référence de raccordement" est consultable dans la liste des tâches du porteur pour le projet
        Et une tâche "relance transmission de la demande complète raccordement" est planifiée pour le projet lauréat

    Scénario: Le système supprime la tâche liée à l'accusé de réception d'un dossier de raccordement si celui-ci est supprimé
        Etant donné une demande complète de raccordement sans accusé de réception pour le projet lauréat
        Quand le porteur supprime le dossier de raccordement pour le projet lauréat
        Alors une tâche indiquant de "renseigner l'accusé de réception de la demande complète de raccordement" n'est plus consultable dans la liste des tâches du porteur pour le projet

    Scénario: Le système supprime la tâche liée à la transmission d'un document de raccordement (ptf, cr, crd) si celui-ci est supprimé
        Etant donné le projet lauréat "Du four bordelais"
        Et un cahier des charges permettant la modification du projet
        Et une demande complète de raccordement pour le projet lauréat
        Quand le porteur supprime le dossier de raccordement pour le projet lauréat
        Alors une tâche indiquant de "transmettre un document de raccordement (ptf,cr ou crd)" n'est plus consultable dans la liste des tâches du porteur pour le projet

    Scénario: Le système ne supprime pas la tâche liée à l'accusé de réception d'un dossier de raccordement si un autre dossier est supprimé
        Etant donné le projet lauréat "Du boulodrome de Lyon"
        Et une demande complète de raccordement sans accusé de réception pour le projet lauréat
        Et une demande complète de raccordement pour le projet lauréat
        Quand le porteur supprime le dossier de raccordement pour le projet lauréat
        Alors une tâche indiquant de "renseigner l'accusé de réception de la demande complète de raccordement" est consultable dans la liste des tâches du porteur pour le projet

    Scénario: Le système ne supprime pas la tâche liée à la transmission d'un document de raccordement (ptf, cr, crd) pour un dossier si un autre est supprimé
        Etant donné le projet lauréat "Du boulodrome de Lyon"
        Et une demande complète de raccordement pour le projet lauréat
        Et une demande complète de raccordement pour le projet lauréat
        Quand le porteur supprime le dossier de raccordement pour le projet lauréat
        Alors une tâche indiquant de "transmettre un document de raccordement (ptf,cr ou crd)" est consultable dans la liste des tâches du porteur pour le projet

    Scénario: Supprimer le dossier (avec la date de mise en service la plus tardive) doit recalculer la mise en service du raccordement avec d'autres dossiers en service
        Etant donné le projet lauréat "Du boulodrome de Bordeaux" avec :
            | date notification | 2022-01-01 |
        Et une demande complète de raccordement pour le projet lauréat avec :
            | La référence du dossier de raccordement | OUE-RP-2022-000031 |
        Et une date de mise en service pour le dossier de raccordement du projet lauréat avec :
            | La référence du dossier de raccordement | OUE-RP-2022-000031 |
            | La date de mise en service              | 2024-01-01         |
        Et une demande complète de raccordement pour le projet lauréat avec :
            | La référence du dossier de raccordement | OUE-RP-2022-000032 |
        Et une date de mise en service pour le dossier de raccordement du projet lauréat avec :
            | La référence du dossier de raccordement | OUE-RP-2022-000032 |
            | La date de mise en service              | 2025-01-01         |
        Quand la dgec supprime le dossier de raccordement pour le projet lauréat avec :
            | La référence du dossier de raccordement | OUE-RP-2022-000032 |
        Alors le raccordement du projet lauréat devrait être en service avec :
            | La référence du dossier de raccordement | OUE-RP-2022-000031 |
            | La date de mise en service              | 2024-01-01         |

    Scénario: Supprimer le dossier (avec la date de mise en service la plus tardive) doit supprimer la mise en service du raccordement si pas d'autres dossiers
        Etant donné une date de mise en service pour le dossier de raccordement du projet lauréat
        Quand la dgec supprime le dossier de raccordement pour le projet lauréat
        Alors il ne devrait pas y avoir de mise en service dans le raccordement du projet lauréat

    Scénario: Supprimer le dossier de raccordement d'un projet abandonné avec PPA
        Etant donné une demande d'abandon accordée avec signalement de PPA pour le projet lauréat
        Quand la dgec supprime le dossier de raccordement pour le projet lauréat
        Alors le dossier ne devrait plus être consultable dans la liste des dossiers du raccordement pour le projet

    Scénario: Supprimer le dossier de raccordement d'un projet en cours d'abandon avec PPA
        Etant donné une demande d'abandon en cours avec signalement de PPA pour le projet lauréat
        Quand la dgec supprime le dossier de raccordement pour le projet lauréat
        Alors le dossier ne devrait plus être consultable dans la liste des dossiers du raccordement pour le projet

    Scénario: Impossible de supprimer un dossier non référencé dans le raccordement du projet
        Quand le porteur supprime un dossier de raccordement non référencé pour le projet lauréat
        Alors le porteur devrait être informé que "Le dossier n'est pas référencé dans le raccordement de ce projet"

    Scénario: Impossible pour un porteur de projet de supprimer un dossier ayant déjà une date de mise en service
        Etant donné une date de mise en service pour le dossier de raccordement du projet lauréat
        Quand le porteur supprime le dossier de raccordement pour le projet lauréat
        Alors le porteur devrait être informé que "Un dossier avec une date de mise en service ne peut pas être supprimé"

    Scénario: Impossible pour un porteur de projet de supprimer un dossier lorsque le projet est achevé
        Etant donné l'achèvement réel transmis pour le projet lauréat
        Quand le porteur supprime le dossier de raccordement pour le projet lauréat
        Alors le porteur devrait être informé que "Impossible de faire un changement pour un projet achevé"

    Scénario: Impossible de supprimer un dossier de raccordement si le projet a une demande d'abandon en cours
        Et une demande d'abandon en cours pour le projet lauréat
        Quand la dgec supprime le dossier de raccordement pour le projet lauréat
        Alors la dgec devrait être informé que "Impossible de faire un changement car une demande d'abandon est en cours pour le projet"

    Scénario: Impossible de supprimer un dossier de raccordement si le projet est abandonné
        Et une demande d'abandon accordée pour le projet lauréat "Du boulodrome de Marseille"
        Quand la dgec supprime le dossier de raccordement pour le projet lauréat
        Alors la dgec devrait être informé que "Impossible de faire un changement pour un projet abandonné"
