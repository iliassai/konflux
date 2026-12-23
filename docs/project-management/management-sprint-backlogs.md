# Konflux — Sprint backlogs reconstitués

**Version de travail pour la présentation**  
**Méthode de reconstruction :** regrouper par semaines les commits datés des deux dépôts, puis relier chaque livrable aux éléments du [Product Backlog](management-product-backlog.md). La séquence n’est pas une preuve de tâches quotidiennes ou de dates exactes de réunions.

## Cadence réelle à expliquer

- Une itération était organisée autour des journées de cours, approximativement d’une semaine à l’autre.
- Le jour de cours servait à présenter le livrable, obtenir le retour du professeur de mobile (partie prenante académique), faire un bilan/rétrospective et choisir les priorités de la prochaine itération.
- Pendant la semaine, les deux développeurs se synchronisaient au besoin, environ trois jours après le début ou une fois dans la semaine selon la complexité.
- La veille du cours, ils essayaient le livrable pour arriver avec une version montrable et les problèmes identifiés.
- Il n’y avait pas de réunion quotidienne régulière. Présenter le fonctionnement comme une approche Agile itérative avec des sprints hebdomadaires adaptés, et non comme Scrum strict.

## Itérations et livrables observables

| Sprint reconstitué | Fenêtre approximative | But / planification | Backlog de sprint — uniquement éléments PB | Livrable et trace Git |
| --- | --- | --- | --- | --- |
| S0 — Cadrage et socle | 27 oct.–2 nov. | Mettre en place une base mobile montrable et décider d’une direction visuelle initiale. | PB-01 | Initialisation Expo, thème Nord et navigation à onglets. `6f7e300`, `b082265`, `ed662b2`, `0124a9c`, `186b03e` |
| S1 — Premier calendrier | 3–9 nov. | Construire les vues calendrier et les premiers éléments réutilisables/personnels. | PB-02, PB-01 | Liste de tâches, événements simulés, sélecteurs semaine/mois, prompt de vote, transitions et renommage Tasks → Plans. `21f04d6`, `ed6264d`, `61851e9`, `1ac178f`, `fd85041`, `9d871a9`, `b2ad68e`, `0b937b6` |
| S2 — Groupes simulés | 10–16 nov. | Ajouter le deuxième grand domaine produit, les groupes et leur navigation de détail. | PB-03 | Liste, cartes, écran détail, visibilité et navigation de pile. `48872d7`, `aa356b1`, `358f17d`, `d3f5aac` |
| S3 — Plans et espace personnel | 17–23 nov. | Étendre la navigation; donner forme au catalogue de plans, à l’espace utilisateur et au début du formulaire de proposition. | PB-04, PB-05 | Plans ouverts/confirmés, préférences et première étape de proposition; passage aux onglets natifs. `ecb1531`, `1178ec4`, `1db5f63`, `11f1e66`, `904f9b9`, `3636dd9` |
| S4 — Parcours groupe-plan complet en prototype | 24–30 nov. | Fermer les trous du parcours de démonstration et rendre les actions interactives. | PB-02, PB-03, PB-04 | Création/invitation/adhésion, filtrage par date, vote interactif, composition événement/tâche, résultats et confirmation. `5ee6466`, `8056fcf`, `9facbb2`, `840da3a`, `a75f916`, `df0d866` |
| S5 — Cohérence visuelle | 1–7 déc. | Rendre les contrôles réutilisables et harmoniser l’interface sur les écrans existants. | PB-06 | Galerie de variantes, documentation UI, centralisation des variantes Nord. `01a905a`, `8a0c260` |
| S6 — Stabiliser le prototype et concevoir le backend | 8–14 déc. | Clarifier les données simulées et cadrer la future persistance avant de commencer le serveur. | PB-02, PB-03, PB-04, PB-06, PB-07 | Tâches indépendantes des jours, relations de données et horaires unifiés, proposition d’architecture et de modèle backend. `df3af3c`, `306c000`, `bd4e83c`, `4d08352` |
| S7 — Backend et première intégration mobile | 15–21 déc. | Construire les API par tranches et connecter d’abord l’identité/groupes, puis les plans. | PB-08, PB-09, PB-10, PB-12, PB-13, PB-14 | Backend initial/CI/schéma, Clerk et groupes, disponibilité/plans; client Clerk/groupes, puis proposition/vote/confirmation connectés. Backend: `e2066f1`, `176cd89`, `21fba14`, `4bbfadb`, `4242e5e`, `847f8a8`; mobile: `fd45af4`, `4f9184a`, `26fb5cd`. |
| S8 — Calendrier, tâches et disponibilité mobile | 22 déc.–en cours au 23 déc. | Terminer le slice M4 du backend puis connecter les dernières données personnelles au mobile. | PB-11, PB-15, PB-16, PB-17 | API calendrier/tâches fusionnée le 22 déc. (`df4dac0`, merge `d93f684`). Le calendrier mobile est connecté dans `26fb5cd`. Les tâches et disponibilités mobiles figurent dans le diff actuel de `feat/mobile-availability-todos-api`; elles restent en cours jusqu’à revue, vérification et commit. |

## Lecture de la planification

La progression est construite par dépendances produit plutôt que par couches isolées :

1. Établir un parcours et des écrans visibles (PB-01 à PB-05).
2. Rendre le prototype cohérent et expliciter son modèle de données (PB-06, PB-07).
3. Créer le backend et ses règles de sécurité, puis les API par parcours (PB-08 à PB-11).
4. Connecter l’application progressivement aux parcours livrés par le backend (PB-12 à PB-17).

Le choix d’ordre a permis de discuter tôt des écrans et du besoin, puis de révéler les dépendances d’identité, de confidentialité, de données et de réseau au moment des intégrations.

## Ce que les preuves montrent — et ne montrent pas

- Les journaux Git prouvent les incréments et leur date de commit/merge, pas à eux seuls les dates de sprint, les réunions, les rôles quotidiens ou la répartition individuelle des tâches.
- Les deux dépôts montrent une collaboration à deux comptes auteurs, mais les domaines de responsabilité doivent être confirmés avec les deux membres. Ne pas attribuer un sprint uniquement d’après le nom de l’auteur d’un commit.
- Le parcours groupes est décrit dans le guide d’intégration comme vérifié avec deux comptes. Les tests d’intégration backend sont présents dans le dépôt. Ne pas affirmer que la CI était verte ou que le parcours complet plan→vote→confirmation a été validé en bout en bout sans vérifier les résultats récents.
- Les éléments de S8 issus du diff non commité sont du travail en cours, pas un sprint terminé.
