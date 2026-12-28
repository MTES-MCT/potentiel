# language: fr
@raccordement
@document-raccordement
Fonctionnalité: Supprimer un document

  Contexte:
    Etant donné le gestionnaire de réseau "Enedis"
    Et le projet lauréat "Du boulodrome de Marseille"
    Et un cahier des charges permettant la modification du projet
    Et le gestionnaire de réseau "Enedis" attribué au raccordement du projet lauréat

  Scénario: Supprimer un document d'un dossier de raccordement complet
    Etant donné une demande complète de raccordement pour le projet lauréat
    Et un document convention de raccordement directe pour le projet lauréat
    Quand le porteur supprime un document convention de raccordement directe pour le projet lauréat
    Alors le document ne devrait plus être consultable dans le dossier de raccordement du projet lauréat
    Et une tâche indiquant de "transmettre un document de raccordement (ptf,cr ou crd)" est consultable dans la liste des tâches du porteur pour le projet
    Et le dossier de raccordement du projet lauréat devrait être incomplet


  Plan du Scénario: Supprimer un document d'un dossier de raccordement
    Etant donné une demande complète de raccordement pour le projet lauréat
    Et un document <document existant> pour le projet lauréat
    Quand le porteur supprime un document <document existant> pour le projet lauréat
    Alors le document ne devrait plus être consultable dans le dossier de raccordement du projet lauréat
    Et une tâche indiquant de "transmettre un document de raccordement (ptf,cr ou crd)" est consultable dans la liste des tâches du porteur pour le projet

    Exemples:
      | document existant                   |
      | proposition technique et financière |
      | convention de raccordement          |

  Scénario: Supprimer une convention de raccordement ne réactive pas la tâche générale de transmission de document mais réactive la tâche spécifique à la convention de raccordement
    Etant donné une demande complète de raccordement pour le projet lauréat
    Et un document proposition technique et financière pour le projet lauréat
    Et un document convention de raccordement pour le projet lauréat
    Quand le porteur supprime un document convention de raccordement pour le projet lauréat
    Alors une tâche indiquant de "transmettre un document de raccordement (ptf,cr ou crd)" n'est plus consultable dans la liste des tâches du porteur pour le projet
    Et une tâche indiquant de "transmettre une convention de raccordement" est consultable dans la liste des tâches du porteur pour le projet
    Et le dossier de raccordement du projet lauréat devrait être incomplet

  Scénario: Supprimer une proposition technique et financière ne réactive pas la tâche générale de transmission mais réactive la tâche spécifique à la proposition technique et financière
    Etant donné une demande complète de raccordement pour le projet lauréat
    Et un document proposition technique et financière pour le projet lauréat
    Et un document convention de raccordement pour le projet lauréat
    Quand le porteur supprime un document proposition technique et financière pour le projet lauréat
    Alors une tâche indiquant de "transmettre un document de raccordement (ptf,cr ou crd)" n'est plus consultable dans la liste des tâches du porteur pour le projet
    Et une tâche indiquant de "transmettre une proposition technique et financière" est consultable dans la liste des tâches du porteur pour le projet
    Et le dossier de raccordement du projet lauréat devrait être incomplet

  Scénario: Supprimer un document pour un projet abandonné avec PPA
    Etant donné une demande complète de raccordement pour le projet lauréat
    Et un document proposition technique et financière pour le projet lauréat
    Et une demande d'abandon accordée avec signalement de PPA pour le projet lauréat
    Quand le porteur supprime un document proposition technique et financière pour le projet lauréat
    Alors le document ne devrait plus être consultable dans le dossier de raccordement du projet lauréat

  Scénario: Supprimer un document pour un projet en cours d'abandon avec PPA
    Etant donné une demande complète de raccordement pour le projet lauréat
    Et un document proposition technique et financière pour le projet lauréat
    Et une demande d'abandon en cours avec signalement de PPA pour le projet lauréat
    Quand le porteur supprime un document proposition technique et financière pour le projet lauréat
    Alors le document ne devrait plus être consultable dans le dossier de raccordement du projet lauréat

  Scénario: La dgec supprime un document d'un projet achevé
    Etant donné une demande complète de raccordement pour le projet lauréat
    Et un document transmis pour le projet lauréat
    Et l'achèvement réel transmis pour le projet lauréat
    Quand la dgec supprime un document pour le projet lauréat
    Alors le document ne devrait plus être consultable dans le dossier de raccordement du projet lauréat

  Scénario: La dgec supprime un document d'un projet en service
    Etant donné une demande complète de raccordement pour le projet lauréat
    Et un document transmis pour le projet lauréat
    Et une date de mise en service pour le dossier de raccordement du projet lauréat
    Quand la dgec supprime un document pour le projet lauréat
    Alors le document ne devrait plus être consultable dans le dossier de raccordement du projet lauréat

  Scénario: Impossible de modifier un document qui n'a pas été transmis
    Etant donné une demande complète de raccordement pour le projet lauréat
    Et un document convention de raccordement pour le projet lauréat
    Quand le porteur supprime un document proposition technique et financière pour le projet lauréat
    Alors le porteur devrait être informé que "Il n'existe pas de document de ce type dans ce dossier de raccordement"

  Scénario: Impossible de supprimer un document pour un projet en cours d'abandon
    Etant donné une demande complète de raccordement pour le projet lauréat
    Et un document proposition technique et financière pour le projet lauréat
    Et une demande d'abandon en cours pour le projet lauréat
    Quand le porteur supprime un document proposition technique et financière pour le projet lauréat
    Alors le porteur devrait être informé que "Impossible de faire un changement car une demande d'abandon est en cours pour le projet"

  Scénario: Impossible de supprimer un document pour un projet abandonné
    Etant donné une demande complète de raccordement pour le projet lauréat
    Et un document proposition technique et financière pour le projet lauréat
    Et une demande d'abandon accordée pour le projet lauréat "Du boulodrome de Marseille"
    Quand le porteur supprime un document proposition technique et financière pour le projet lauréat
    Alors le porteur devrait être informé que "Impossible de faire un changement pour un projet abandonné"
