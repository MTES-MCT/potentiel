# language: fr
@notifications
Fonctionnalité: Supprimer une notification suite à une information enregistrée

  Contexte:
    Etant donné le projet lauréat "Du boulodrome de Marseille" avec :
      | appel d'offres | PPE2 - Petit PV Bâtiment |
    Et la dreal "Dreal du sud" associée à la région du projet

  @NotImplemented
  Scénario: Supprimer une notification relative à un changement de représentant légal enregistré
    Etant donné un changement de représentant légal enregistré pour le projet lauréat
    Quand la dreal supprime la notification
    Alors la notification a été supprimée

  @NotImplemented
  Scénario: Impossible de supprimer une notification inexistante
    Quand la dreal supprime une notification  inexistante
    Alors l'utilisateur devrait être informé que "La notification n'existe pas"
