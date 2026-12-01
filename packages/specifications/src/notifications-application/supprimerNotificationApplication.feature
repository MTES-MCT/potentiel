# language: fr
@notifications-application
Fonctionnalité: Supprimer une notification application suite à une information enregistrée

  Contexte:
    Etant donné le projet lauréat "Du boulodrome de Marseille" avec :
      | appel d'offres | PPE2 - Petit PV Bâtiment |
    Et la dreal "Dreal du sud" associée à la région du projet

  Scénario: Supprimer une notification application relative à un changement de représentant légal enregistré
    Etant donné un changement de représentant légal enregistré pour le projet lauréat
    Quand la dreal supprime la notification application
    Alors la notification application a été supprimée

  Scénario: Impossible de supprimer une notification application inexistante
    Quand la dreal supprime une notification application inexistante
    Alors l'utilisateur devrait être informé que "La notification n'existe pas"
