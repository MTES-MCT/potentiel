# language: fr
@raccordement
@demande-complète-raccordement
Fonctionnalité: Modifier une DCR

    Contexte:
        Etant donné le gestionnaire de réseau "Enedis"
        Et le projet lauréat "Du boulodrome de Marseille"
        Et un cahier des charges permettant la modification du projet
        Et le gestionnaire de réseau "Enedis" attribué au raccordement du projet lauréat
        Et la dreal "Dreal du sud" associée à la région du projet

    Plan du Scénario: Modifier une DCR
        Etant donné une demande complète de raccordement pour le projet lauréat
        Quand <role> modifie la demande complète de raccordement
        Alors le dossier est consultable dans la liste des dossiers de raccordement du projet lauréat
        Et la demande complète de raccordement devrait être consultable dans le dossier de raccordement du projet lauréat

        Exemples:
            | role       |
            | le porteur |
            | la dreal   |
            | la dgec    |


    Plan du Scénario: Modifier une DCR pour un projet abandonné avec PPA
        Etant donné une demande complète de raccordement pour le projet lauréat
        Et une demande d'abandon accordée avec déclaration de PPA
        Quand <role> modifie la demande complète de raccordement
        Alors le dossier est consultable dans la liste des dossiers de raccordement du projet lauréat
        Et la demande complète de raccordement devrait être consultable dans le dossier de raccordement du projet lauréat

        Exemples:
            | role       |
            | le porteur |
            | la dreal   |
            | la dgec    |


    Plan du Scénario: Modifier une DCR pour un projet en cours d'abandon avec PPA
        Etant donné une demande complète de raccordement pour le projet lauréat
        Et une demande d'abandon en cours avec signalement de PPA pour le projet lauréat
        Quand <role> modifie la demande complète de raccordement
        Alors le dossier est consultable dans la liste des dossiers de raccordement du projet lauréat
        Et la demande complète de raccordement devrait être consultable dans le dossier de raccordement du projet lauréat

        Exemples:
            | role       |
            | le porteur |
            | la dreal   |
            | la dgec    |



    Scénario: la dgec modifie une DCR pour un projet en service
        Etant donné une demande complète de raccordement pour le projet lauréat
        Et une date de mise en service pour le dossier de raccordement du projet lauréat
        Quand la dgec modifie la demande complète de raccordement
        Alors le dossier est consultable dans la liste des dossiers de raccordement du projet lauréat
        Et la demande complète de raccordement devrait être consultable dans le dossier de raccordement du projet lauréat

    Scénario: la dgec modifie une DCR pour un projet achevé
        Etant donné une demande complète de raccordement pour le projet lauréat
        Et l'achèvement réel transmis pour le projet lauréat
        Quand la dgec modifie la demande complète de raccordement
        Alors le dossier est consultable dans la liste des dossiers de raccordement du projet lauréat
        Et la demande complète de raccordement devrait être consultable dans le dossier de raccordement du projet lauréat

    Scénario: Un porteur de projet modifie une DCR importée par le système sans accusé de réception
        Etant donné une demande complète de raccordement sans accusé de réception pour le projet lauréat
        Et un document convention de raccordement directe pour le projet lauréat
        Et le dossier de raccordement du projet lauréat devrait être incomplet
        Quand le porteur modifie la demande complète de raccordement
        Alors le dossier est consultable dans la liste des dossiers de raccordement du projet lauréat
        Et la demande complète de raccordement devrait être consultable dans le dossier de raccordement du projet lauréat
        Et une tâche indiquant de "renseigner l'accusé de réception de la demande complète de raccordement" n'est plus consultable dans la liste des tâches du porteur pour le projet
        Et le dossier de raccordement du projet lauréat devrait être complet

    Scénario: Un porteur de projet ajoute la date de qualification manquante d'une DCR
        Etant donné une demande complète de raccordement sans date de qualification pour le projet lauréat
        Et un document convention de raccordement directe pour le projet lauréat
        Et le dossier de raccordement du projet lauréat devrait être incomplet
        Quand le porteur modifie la demande complète de raccordement
        Alors la demande complète de raccordement devrait être consultable dans le dossier de raccordement du projet lauréat
        Et le dossier de raccordement du projet lauréat devrait être complet

    Plan du scénario: Ajouter une date de qualification à une DCR incomplète pour un projet en service
        Etant donné une demande complète de raccordement sans date de qualification pour le projet lauréat
        Et une date de mise en service pour le dossier de raccordement du projet lauréat
        Quand <role> modifie la demande complète de raccordement
        Alors le dossier est consultable dans la liste des dossiers de raccordement du projet lauréat
        Et la demande complète de raccordement devrait être consultable dans le dossier de raccordement du projet lauréat

        Exemples:
            | role       |
            | le porteur |
            | la dreal   |

    Plan du scénario: Ajouter l'accusé de réception à une DCR incomplète pour un projet en service
        Etant donné une demande complète de raccordement sans accusé de réception pour le projet lauréat
        Et une date de mise en service pour le dossier de raccordement du projet lauréat
        Quand <role> modifie la demande complète de raccordement
        Alors le dossier est consultable dans la liste des dossiers de raccordement du projet lauréat
        Et la demande complète de raccordement devrait être consultable dans le dossier de raccordement du projet lauréat

        Exemples:
            | role       |
            | le porteur |
            | la dreal   |

    Plan du scénario: Ajouter l'accusé de réception à une DCR incomplète pour un projet achevé
        Etant donné une demande complète de raccordement sans accusé de réception pour le projet lauréat
        Et l'achèvement réel transmis pour le projet lauréat
        Quand <role> modifie la demande complète de raccordement
        Alors le dossier est consultable dans la liste des dossiers de raccordement du projet lauréat
        Et la demande complète de raccordement devrait être consultable dans le dossier de raccordement du projet lauréat

        Exemples:
            | role       |
            | le porteur |
            | la dreal   |

    Scénario: Modifier seulement la date de qualification d'une DCR, mais pas l'accusé de réception
        Etant donné une demande complète de raccordement pour le projet lauréat
        Quand le porteur modifie la demande complète de raccordement avec :
            | Le document a été modifié ? | non |
        Alors le dossier est consultable dans la liste des dossiers de raccordement du projet lauréat
        Et la demande complète de raccordement devrait être consultable dans le dossier de raccordement du projet lauréat

    Scénario: Impossible de modifier une DCR sans apporter de modification
        Etant donné une demande complète de raccordement pour le projet lauréat
        Quand le porteur modifie la demande complète de raccordement avec les mêmes valeurs
        Alors le porteur devrait être informé que "Aucune modification n’a été apportée"

    Scénario: Impossible de modifier une DCR pour un projet sans dossier de raccordement
        Quand le porteur modifie la demande complète de raccordement avec :
            | La référence du dossier de raccordement | OUE-RP-2022-000033 |
        Alors le porteur devrait être informé que "Le dossier n'est pas référencé dans le raccordement de ce projet"

    Scénario: Impossible de modifier une DCR pour un dossier n'étant pas référencé dans le raccordement du projet
        Etant donné une demande complète de raccordement pour le projet lauréat avec :
            | La référence du dossier de raccordement | OUE-RP-2022-000033 |
        Quand le porteur modifie la demande complète de raccordement avec :
            | La référence du dossier de raccordement | OUE-RP-2022-000034 |
        Alors le porteur devrait être informé que "Le dossier n'est pas référencé dans le raccordement de ce projet"

    Scénario: Impossible de modifier une DCR avec une date de qualification dans le futur
        Etant donné une demande complète de raccordement pour le projet lauréat
        Quand le porteur modifie la demande complète de raccordement avec :
            | La date de qualification | 2999-12-31 |
        Alors le porteur devrait être informé que "La date ne peut pas être une date future"

    Plan du scénario: Impossible pour un profil non admin de modifier une DCR complète si le projet est déjà en service
        Etant donné une demande complète de raccordement pour le projet lauréat
        Et une date de mise en service pour le dossier de raccordement du projet lauréat
        Quand <role> modifie la demande complète de raccordement
        Alors <role> devrait être informé que "La demande complète de raccordement du dossier ne peut pas être modifiée car celui-ci dispose déjà d'une date de mise en service"

        Exemples:
            | role       |
            | le porteur |
            | la dreal   |

    Scénario: Impossible pour un profil non admin de modifier une DCR complète si le projet est achevé
        Etant donné une demande complète de raccordement pour le projet lauréat
        Et l'achèvement réel transmis pour le projet lauréat
        Quand <role> modifie la demande complète de raccordement
        Alors <role> devrait être informé que "Impossible de faire un changement pour un projet achevé"

        Exemples:
            | role       |
            | le porteur |
            | la dreal   |

    Scénario: Impossible de modifier une DCR si le projet a une demande d'abandon en cours
        Etant donné une demande complète de raccordement pour le projet lauréat
        Et une date de mise en service pour le dossier de raccordement du projet lauréat
        Et une demande d'abandon en cours pour le projet lauréat
        Quand la dgec modifie la demande complète de raccordement
        Alors la dgec devrait être informé que "Impossible de faire un changement car une demande d'abandon est en cours pour le projet"

    Scénario: Impossible de modifier une DCR si le projet est abandonné
        Etant donné une demande complète de raccordement pour le projet lauréat
        Et une date de mise en service pour le dossier de raccordement du projet lauréat
        Et une demande d'abandon accordée pour le projet lauréat "Du boulodrome de Marseille"
        Quand la dgec modifie la demande complète de raccordement
        Alors la dgec devrait être informé que "Impossible de faire un changement pour un projet abandonné"
