# language: fr
@lauréat
@nom-projet
Fonctionnalité: Enregistrer un changement de nom d'un projet lauréat en tant que porteur

    Contexte:
        Etant donné le projet lauréat "Du boulodrome de Marseille" avec :
            | appel d'offres | PPE2 - Petit PV Bâtiment |
        Et la dreal "Dreal du sud" associée à la région du projet

    Scénario: Enregistrer un changement de nom d'un projet lauréat en tant que porteur
        Etant donné le projet lauréat "Du boulodrome de Merignac" avec :
            | appel d'offres | PPE2 - Innovation  |
            | région         | Nouvelle-Aquitaine |
        Et la dreal "Dreal Nouvelle-Aquitaine" associée à la région du projet
        Quand le porteur enregistre un changement de nom du projet avec :
            | date | 2026-01-18 |
        Alors le projet lauréat devrait être consultable
        Et un email a été envoyé à la dreal avec :
            | sujet | Potentiel - Du boulodrome de Merignac - Déclaration de changement de nom du projet |
            | url   | https://potentiel.beta.gouv.fr/laureats/.*                                         |
        Et un email a été envoyé au porteur avec :
            | sujet | Potentiel - Du boulodrome de Merignac - Déclaration de changement de nom du projet |
            | url   | https://potentiel.beta.gouv.fr/laureats/.*                                         |
        # Et une notification a été ajoutée pour la dreal avec :
        #     | type    | changement |
        #     | domaine | lauréat    |
        #     | date    | 2026-01-18 |

    Scénario: Impossible d'enregistrer un changement de nom d'un projet abandonné
        Etant donné une demande d'abandon accordée pour le projet lauréat "Du boulodrome de Marseille"
        Quand un porteur enregistre un changement de nom du projet
        Alors le porteur devrait être informé que "Impossible de faire un changement pour un projet abandonné"

    Scénario: Impossible de faire un changement d'un projet lauréat si une demande d'abandon est en cours
        Et une demande d'abandon en cours pour le projet lauréat
        Quand un porteur enregistre un changement de nom du projet
        Alors le porteur devrait être informé que "Impossible de faire un changement car une demande d'abandon est en cours pour le projet"

    Scénario: Impossible d'enregistrer le changement de producteur d'un projet achevé
        Et l'achèvement réel transmis pour le projet lauréat
        Quand un porteur enregistre un changement de nom du projet
        Alors le porteur devrait être informé que "Impossible de faire un changement pour un projet achevé"

    Scénario: Impossible d'enregistrer un changement de nom d'un projet lauréat avec la même valeur
        Quand un porteur enregistre un changement de nom du projet avec la même valeur
        Alors l'utilisateur devrait être informé que "Aucune modification n’a été apportée"

    Scénario: Impossible d'enregistrer un changement de nom d'un projet lauréat si le CDC ne le permet pas
        Etant donné le projet lauréat "Du boulodrome de Toulouse" avec :
            | appel d'offres | PPE2 - Eolien |
        Quand un porteur enregistre un changement de nom du projet
        Alors l'utilisateur devrait être informé que "Le cahier des charges de ce projet ne permet pas ce changement"
