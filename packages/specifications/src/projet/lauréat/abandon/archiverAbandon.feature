# language: fr
@abandon @archivage-abandon
Fonctionnalité: Archiver une demande d'abandon

    Contexte:
        Etant donné le projet lauréat "Du boulodrome de Marseille" avec :
            | appel d'offres | PPE2 - Sol |
            | période        | 8          |
        Et un cahier des charges permettant la modification du projet

    Scénario: Archiver une demande en cours
        Etant donné une demande d'abandon en cours pour le projet lauréat
        Quand la dgec archive la demande d'abandon
        Alors la demande d'abandon du projet lauréat devrait être archivée
        Et aucun email n'a été envoyé au porteur

    Scénario: Archiver une demande en instruction
        Etant donné une demande d'abandon en instruction pour le projet lauréat
        Quand la dgec archive la demande d'abandon
        Alors la demande d'abandon du projet lauréat devrait être archivée
        Et aucun email n'a été envoyé au porteur

    Scénario: Archiver une demande en attente de confirmation ferme la tâche du porteur
        Etant donné une demande d'abandon à confirmer pour le projet lauréat
        Quand la dgec archive la demande d'abandon
        Alors la demande d'abandon du projet lauréat devrait être archivée
        Et aucun email n'a été envoyé au porteur
        Et une tâche indiquant de "confirmer un abandon" n'est plus consultable dans la liste des tâches du porteur pour le projet

    Scénario: Archiver une demande confirmée
        Etant donné une demande d'abandon confirmée pour le projet lauréat
        Quand la dgec archive la demande d'abandon
        Alors la demande d'abandon du projet lauréat devrait être archivée

    Scénario: Une nouvelle demande peut être déposée après archivage
        Etant donné une demande d'abandon en instruction pour le projet lauréat
        Et la dgec archive la demande d'abandon
        Quand le porteur demande à nouveau l'abandon pour le projet lauréat
        Alors l'abandon du projet lauréat devrait être de nouveau demandé
        Et la précédente demande d'abandon devrait rester archivée

    Scénario: Les statistiques des abandons à traiter excluent les demandes archivées
        Etant donné une demande d'abandon en cours pour le projet lauréat
        Et la dgec a 1 abandons à instruire
        Quand la dgec archive la demande d'abandon
        Alors la dgec a 0 abandons à instruire

    Scénario: La DREAL archive une demande relevant de sa compétence
        Etant donné le projet lauréat "Du boulodrome de Marseille" avec :
            | appel d'offres | PPE2 - Petit PV Bâtiment |
            | période        | 1                        |
        Et la dreal "Dreal du sud" associée à la région du projet
        Et une demande d'abandon en cours pour le projet lauréat
        Et la dreal a 1 abandons à instruire
        Quand la dreal archive la demande d'abandon
        Alors la demande d'abandon du projet lauréat devrait être archivée
        Et la dreal a 0 abandons à instruire

    Scénario: Impossible d'archiver une demande déjà archivée
        Etant donné une demande d'abandon archivée pour le projet lauréat
        Quand la dgec archive la demande d'abandon
        Alors la dgec devrait être informé que "La demande d'abandon est déjà archivée"

    Plan du scénario: Impossible d'archiver une demande traitée
        Etant donné une demande d'abandon <état> pour le projet lauréat
        Quand la dgec archive la demande d'abandon
        Alors la dgec devrait être informé que "La demande d'abandon ne peut pas être archivée"

        Exemples:
            | état     |
            | accordée |
            | rejetée  |
            | annulée  |
