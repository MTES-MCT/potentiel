# language: fr
@abandon @archivage-abandon
Fonctionnalité: Désarchiver une demande d'abandon

    Contexte:
        Etant donné le projet lauréat "Du boulodrome de Marseille" avec :
            | appel d'offres | PPE2 - Sol |
            | période        | 8          |
        Et un cahier des charges permettant la modification du projet

    Scénario: Désarchiver une demande en cours
        Etant donné une demande d'abandon archivée pour le projet lauréat
        Quand la dgec désarchive la demande d'abandon
        Alors l'abandon du projet lauréat devrait être demandé
        Et aucun email n'a été envoyé au porteur
        Et la dgec a 1 abandon à instruire

    Scénario: Désarchiver une demande conserve son instruction
        Etant donné une demande d'abandon en instruction pour le projet lauréat
        Et la dgec archive la demande d'abandon
        Quand la dgec désarchive la demande d'abandon
        Alors la demande d'abandon du projet lauréat devrait être en instruction
        Et aucun email n'a été envoyé au porteur

    Scénario: Désarchiver une demande en attente de confirmation restaure la tâche
        Etant donné une demande d'abandon à confirmer pour le projet lauréat
        Et la dgec archive la demande d'abandon
        Quand la dgec désarchive la demande d'abandon
        Alors la demande d'abandon du projet lauréat devrait être en attente de confirmation
        Et une tâche indiquant de "confirmer un abandon" est consultable dans la liste des tâches du porteur pour le projet
        Et aucun email n'a été envoyé au porteur

    Scénario: Désarchiver une demande confirmée restaure sa confirmation
        Etant donné une demande d'abandon confirmée pour le projet lauréat
        Et la dgec archive la demande d'abandon
        Quand la dgec désarchive la demande d'abandon
        Alors la demande d'abandon du projet lauréat devrait être confirmée

    Scénario: Seule la dernière demande est désarchivée
        Etant donné une demande d'abandon archivée pour le projet lauréat
        Et une nouvelle demande d'abandon archivée pour le projet lauréat
        Quand la dgec désarchive la demande d'abandon
        Alors l'abandon du projet lauréat devrait être demandé
        Et la précédente demande d'abandon devrait rester archivée

    Scénario: Impossible de désarchiver une demande non archivée
        Etant donné une demande d'abandon en cours pour le projet lauréat
        Quand la dgec désarchive la demande d'abandon
        Alors la dgec devrait être informé que "La demande d'abandon n'est pas archivée"


    Scénario: La DREAL désarchive une demande relevant de sa compétence
        Etant donné le projet lauréat "Du boulodrome de Marseille" avec :
            | appel d'offres | PPE2 - Petit PV Bâtiment |
            | période        | 1                        |
        Et la dreal "Dreal du sud" associée à la région du projet
        Et une demande d'abandon archivée pour le projet lauréat
        Quand la dreal désarchive la demande d'abandon
        Alors l'abandon du projet lauréat devrait être demandé
        Et la dreal a 1 abandons à instruire
