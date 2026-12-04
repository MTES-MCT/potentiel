# language: fr
@notifications
Fonctionnalité: Ajouter une notification suite à une information enregistrée

  Scénario: Une DREAL d'une autre région n'est pas notifiée
    Etant donné le projet lauréat "Du boulodrome de Lille" avec :
      | appel d'offres | PPE2 - Petit PV Bâtiment |
      | période        | 1                        |
      | région         | Bretagne                 |
    Et la dreal "Dreal de Bretagne" associée à la région du projet
    Etant donné la dreal "Dreal du nord" de la région "Hauts-de-France"
    Quand le porteur enregistre un changement de représentant légal le '2026-11-26'
    Alors aucune notification n'a été ajoutée pour la dreal

  Scénario: Ajouter une notification suite à un changement de représentant légal enregistré
    Etant donné le projet lauréat "Du boulodrome de Strasbourg" avec :
      | appel d'offres | PPE2 - Petit PV Bâtiment |
      | période        | 1                        |
      | région         | Grand Est                |
    Et la dreal "Dreal du Grand Est" associée à la région du projet
    Quand le porteur enregistre un changement de représentant légal le '2026-11-26'
    Alors une notification a été ajoutée pour la dreal avec :
      | type    | changement         |
      | domaine | représentant-légal |
      | date    | 2026-11-26         |

  Scénario: Ajouter une notification suite à un changement d'actionnaire enregistré
    Etant donné le projet lauréat "Du boulodrome de Nantes" avec :
      | appel d'offres | PPE2 - Autoconsommation métropole |
      | région         | Pays de la Loire                  |
    Et la dreal "Dreal du Pays de la Loire" associée à la région du projet
    Quand le porteur enregistre un changement d'actionnaire le '2026-02-12'
    Alors une notification a été ajoutée pour la dreal avec :
      | type    | changement  |
      | domaine | actionnaire |
      | date    | 2026-02-12  |

  Scénario: Ajouter une notification suite à un changement de puissance enregistré
    Etant donné le projet lauréat "Du boulodrome de Paris" avec :
      | appel d'offres | PPE2 - Autoconsommation métropole |
      | région         | Île-de-France                     |
    Et la dreal "Dreal d'Île-de-France" associée à la région du projet
    Quand le porteur enregistre un changement de puissance pour le projet lauréat avec :
      | date d'enregistrement | 2026-04-02 |
    Alors une notification a été ajoutée pour la dreal avec :
      | type    | changement |
      | domaine | puissance  |
      | date    | 2026-04-02 |

  Scénario: Ajouter une notification suite à un changement de fournisseur enregistré
    Etant donné le projet lauréat "Du boulodrome de Toulouse" avec :
      | appel d'offres | PPE2 - Eolien |
      | région         | Occitanie     |
    Et la dreal "Dreal d'Occitanie" associée à la région du projet
    Quand le porteur enregistre un changement de fournisseur avec :
      | date d'enregistrement | 2026-12-03 |
    Alors une notification a été ajoutée pour la dreal avec :
      | type    | changement  |
      | domaine | fournisseur |
      | date    | 2026-12-03  |

  Scénario: Ajouter une notification suite à un changement de producteur enregistré
    Etant donné le projet lauréat "Du boulodrome de Nice" avec :
      | appel d'offres | PPE2 - Eolien              |
      | région         | Provence-Alpes-Côte d'Azur |
    Et la dreal "Dreal de Provence-Alpes-Côte d'Azur" associée à la région du projet
    Quand le porteur enregistre un changement de producteur avec :
      | date d'enregistrement | 2026-01-01 |
    Alors une notification a été ajoutée pour la dreal avec :
      | type    | changement |
      | domaine | producteur |
      | date    | 2026-01-01 |

  Scénario: Ajouter une notification suite à un changement de nature de l'exploitation enregistré
    Etant donné le projet lauréat "Du boulodrome de Grenoble" avec :
      | appel d'offres                   | PPE2 - Eolien                 |
      | région                           | Auvergne-Rhône-Alpes          |
      | type de nature de l'exploitation | autoconsommation-individuelle |
      | taux prévisionnel aci            | 99                            |
    Et la dreal "Dreal d'Auvergne-Rhône-Alpes" associée à la région du projet
    Quand le porteur enregistre un changement de nature de l'exploitation du projet lauréat avec :
      | date d'enregistrement            | 2026-12-04                                  |
      | type de nature de l'exploitation | autoconsommation-individuelle-et-collective |
      | taux prévisionnel aci            | 40                                          |
      | taux prévisionnel acc            | 50                                          |
    Alors une notification a été ajoutée pour la dreal avec :
      | type    | changement               |
      | domaine | nature-de-l-exploitation |
      | date    | 2026-12-04               |

  Scénario: Ajouter une notification suite à un changement d'installateur enregistré
    Etant donné le projet lauréat "Du boulodrome de Verdun" avec :
      | appel d'offres | PPE2 - Eolien |
      | région         | Grand Est     |
    Et la dreal "Dreal Grand Est" associée à la région du projet
    Quand le porteur enregistre un changement de fournisseur avec :
      | date d'enregistrement | 2026-12-05 |
    Alors une notification a été ajoutée pour la dreal avec :
      | type    | changement  |
      | domaine | fournisseur |
      | date    | 2026-12-05  |

  Scénario: Ajouter une notification suite à un changement de nom de projet enregistré
    Etant donné le projet lauréat "Du boulodrome de Merignac" avec :
      | appel d'offres | PPE2 - Innovation  |
      | région         | Nouvelle-Aquitaine |
    Et la dreal "Dreal Nouvelle-Aquitaine" associée à la région du projet
    Quand le porteur enregistre un changement de nom du projet avec :
      | date d'enregistrement | 2026-01-18 |
    Alors une notification a été ajoutée pour la dreal avec :
      | type    | changement |
      | domaine | lauréat    |
      | date    | 2026-01-18 |

  Scénario: Ajouter une notification suite à un changement de dispositif de stockage enregistré
    Etant donné le projet lauréat "Du boulodrome de Morteau" avec :
      | appel d'offres | PPE2 - Eolien           |
      | région         | Bourgogne-Franche-Comté |
    Et la dreal "Dreal Bourgogne-Franche-Comté" associée à la région du projet
    Quand le porteur enregistre un changement de dispositif de stockage avec :
      | date d'enregistrement | 2026-01-18 |
    Alors une notification a été ajoutée pour la dreal avec :
      | type    | changement   |
      | domaine | installation |
      | date    | 2026-01-18   |

  Scénario: Ajouter une notification suite à un changement d'installateur enregistré
    Etant donné le projet lauréat "Du boulodrome de Rieupeyroux" avec :
      | appel d'offres | PPE2 - Petit PV Bâtiment |
      | région         | Occitanie                |
    Et la dreal "Dreal Occitanie" associée à la région du projet
    Quand le porteur enregistre un changement d'installateur avec :
      | date d'enregistrement | 2026-03-16 |
    Alors une notification a été ajoutée pour la dreal avec :
      | type    | changement   |
      | domaine | installation |
      | date    | 2026-03-16   |
