# language: fr
@recours
Fonctionnalité: Désarchiver une demande de recours

    Contexte:
        Etant donné le projet éliminé "Du boulodrome de Marseille" avec :
            | appel d'offres | PPE2 - ZNI |

    Scénario: Une demande archivée peut être archivée puis désarchivée
        Etant donné une demande de recours archivée pour le projet éliminé
        Quand la dgec désarchive la demande de recours
        Alors le recours du projet éliminé devrait être demandé
        Et aucun email n'a été envoyé au porteur

    Scénario: Une demande archivée après instruction conserve son instruction après désarchivage
        Etant donné une demande de recours en instruction pour le projet éliminé
        Et  la dgec archive le recours pour le projet éliminé
        Quand la dgec désarchive la demande de recours
        Alors le recours du projet éliminé devrait être en instruction
        Et aucun email n'a été envoyé au porteur


    Scénario: Seule la dernière demande est désarchivée
        Etant donné une demande de recours archivée pour le projet éliminé
        Et une nouvelle demande de recours archivée pour le projet éliminé
        Quand la dgec désarchive la demande de recours
        Alors le recours du projet éliminé devrait être demandé
        Et la précédente demande de recours devrait rester archivée

    Scénario: Les statistiques des recours incluent les demandes déarchivées
        Etant donné une demande de recours archivée pour le projet éliminé
        Alors la dgec a 0 recours à instruire
        Quand la dgec désarchive la demande de recours
        Alors la dgec a 1 recours à instruire

    Scénario: Impossible de désarchiver une demande non archivée
        Etant donné une demande de recours en cours pour le projet éliminé
        Quand la dgec désarchive la demande de recours
        Alors la dgec devrait être informé que "La demande de recours n'est pas archivée"


    Scénario: Impossible de désarchiver si une nouvelle demande est en cours
        Etant donné une demande de recours archivée pour le projet éliminé
        Et le porteur demande le recours pour le projet éliminé
        Quand la dgec désarchive la demande de recours
        Alors la dgec devrait être informé que "La demande de recours n'est pas archivée"

    Scénario: Impossible de désarchiver après le rejet d'une nouvelle demande
        Etant donné une demande de recours archivée pour le projet éliminé
        Et une nouvelle demande de recours rejetée pour le projet éliminé
        Quand la dgec désarchive la demande de recours
        Alors la dgec devrait être informé que "La demande de recours n'est pas archivée"

