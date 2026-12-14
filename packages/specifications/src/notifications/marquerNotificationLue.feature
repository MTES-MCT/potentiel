# language: fr
@notifications
Fonctionnalité: Marquer une notification comme lue

  Contexte:
    Etant donné le projet lauréat "Du boulodrome de Marseille" avec :
      | appel d'offres | PPE2 - Petit PV Bâtiment |
    Et la dreal "Dreal du sud" associée à la région du projet

  Scénario: Marquer une notification comme lue (cas représentant légal)
    Etant donné un changement de représentant légal enregistré pour le projet lauréat
    Quand la dreal marque la notification comme lue
    Alors la notification a été marquée comme lue

  Scénario: Impossible de marquer comme lue une notification inexistante
    Quand la dreal marque la notification comme lue
    Alors l'utilisateur devrait être informé que "La notification n'existe pas"
