# language: fr
@recours
Fonctionnalité: Archiver et désarchiver une demande de recours

    Contexte:
        Etant donné le projet éliminé "Du boulodrome de Marseille" avec :
            | appel d'offres | PPE2 - ZNI |

    Plan du scénario: Une demande non traitée peut être archivée puis désarchivée
        Etant donné une demande de recours <état> pour le projet éliminé
        Quand la <acteur> archive la demande de recours
        Alors la demande de recours est archivée et son statut est <statut>
        Et l'historique du recours contient l'archivage par la <acteur>
        Et aucun email n'a été envoyé au porteur
        Quand la <autre acteur> désarchive la demande de recours
        Alors la demande de recours est désarchivée et son statut est <statut>
        Et l'historique du recours contient le désarchivage par la <autre acteur>
        Et aucun email n'a été envoyé au porteur

        Exemples:
            | état           | statut         | acteur | autre acteur |
            | en cours       | demandé        | dgec   | dreal        |
            | en instruction | en-instruction | dreal  | dgec         |

    Scénario: Une demande déjà archivée ne peut pas être archivée à nouveau
        Etant donné une demande de recours en cours pour le projet éliminé
        Quand la dgec archive la demande de recours
        Et la dreal archive la demande de recours
        Alors la dreal devrait être informé que "La demande de recours est déjà archivée"

    Scénario: Une demande non archivée ne peut pas être désarchivée
        Etant donné une demande de recours en cours pour le projet éliminé
        Quand la dgec désarchive la demande de recours
        Alors la dgec devrait être informé que "La demande de recours n'est pas archivée"

    Plan du scénario: Une demande traitée ne peut pas être archivée
        Etant donné une demande de recours <état> pour le projet éliminé
        Quand la dreal archive la demande de recours
        Alors la dreal devrait être informé que "La demande de recours n'est pas en cours"

        Exemples:
            | état     |
            | accordée |
            | annulée  |
            | rejetée  |

    Scénario: Une date de demande incorrecte ne permet pas d'archiver un autre recours
        Etant donné une demande de recours en cours pour le projet éliminé
        Quand la dgec archive une autre demande de recours
        Alors la dgec devrait être informé que "La demande de recours n'est pas en cours"

