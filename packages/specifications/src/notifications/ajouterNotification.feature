# language: fr
@notifications
Fonctionnalité: Ajouter une notification suite à une information enregistrée

  Contexte:
    Etant donné le projet lauréat "Du boulodrome de Marseille" avec :
      | appel d'offres | PPE2 - Bâtiment |
      | période        | 12              |
      | région         | Bretagne        |
    Et la dreal "Dreal de Bretagne" associée à la région du projet

  Scénario: Une DREAL d'une autre région n'est pas notifiée
    Etant donné la dreal "Dreal du nord" de la région "Hauts-de-France"
    Quand le porteur enregistre un changement de représentant légal le '2026-11-26'
    Alors aucune notification n'a été ajoutée pour la dreal

  Scénario: Ajouter une notification suite à un changement de représentant légal enregistré
    Quand le porteur enregistre un changement de représentant légal le '2026-11-26'
    Alors une notification a été ajoutée pour la dreal avec :
      | type    | changement        |
      | domaine | représentantLégal |
      | date    | 2026-11-26        |

  Scénario: Ajouter une notification suite à un changement d'actionnaire enregistré
    Quand le porteur enregistre un changement d'actionnaire le '2026-02-12'
    Alors une notification a été ajoutée pour la dreal avec :
      | type    | changement  |
      | domaine | actionnaire |
      | date    | 2026-02-12  |

  Scénario: Ajouter une notification suite à un changement de puissance enregistré
    Quand le porteur enregistre un changement de puissance le '2026-04-02'
    Alors une notification a été ajoutée pour la dreal avec :
      | type    | changement |
      | domaine | puissance  |
      | date    | 2026-04-02 |

