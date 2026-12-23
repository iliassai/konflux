# Konflux — Product Backlog reconstitué

**Version de travail pour la présentation**  
**Source :** fonctionnalités du produit, documentation et historique Git des dépôts `konflux` et `konflux-backend`.  
**Important :** ces identifiants et cette structure ont été reconstruits après coup pour rendre le parcours lisible. Ils ne prétendent pas être un tableau de backlog conservé pendant le projet.

## Objectif produit

Permettre à un groupe de proposer une activité, trouver des créneaux compatibles avec les disponibilités partagées, voter et confirmer un horaire, tout en limitant les détails personnels visibles par les autres membres.

## Backlog priorisé

| ID | Priorité | Besoin / élément du backlog | Critère de résultat | État au 23-12-2026 | Traces principales |
| --- | --- | --- | --- | --- | --- |
| PB-01 | P0 | Initialiser l’application mobile, sa navigation principale, son thème et ses composants de base. | L’application s’ouvre avec des sections cohérentes et une base visuelle réutilisable. | Réalisé | `konflux` : `6f7e300`, `0124a9c`, `89a52f0`, `186b03e` (27 oct.–2 nov.) |
| PB-02 | P0 | Construire le calendrier et les éléments personnels de démonstration : semaine/mois, événements, tâches et états de vote visibles dans le calendrier. | L’utilisateur parcourt le calendrier et voit des événements et tâches datés dans les vues prévues. | Prototype réalisé; événements connectés à l’API ensuite | `61851e9`, `1ac178f`, `fd85041`, `a75f916`, `9facbb2`, puis `26fb5cd` |
| PB-03 | P0 | Créer les parcours de groupes : liste, détail, paramètres de visibilité, création, invitation et adhésion. | Un groupe peut être créé ou rejoint et ses membres voient les informations autorisées. | Prototype puis intégration API réalisée | `48872d7`, `aa356b1`, `358f17d`, `5ee6466`, `8056fcf`, `4f9184a` |
| PB-04 | P0 | Créer le cycle de plan : proposition, recherche de créneaux, vote, résultats et confirmation. | Un créateur propose des horaires; les membres répondent; le créateur confirme un horaire admissible. | Prototype réalisé; intégration API réalisée, parcours complet à revérifier avant démo | `ecb1531`, `904f9b9`, `840da3a`, `df0d866`, `847f8a8`, `26fb5cd` |
| PB-05 | P1 | Fournir l’espace « You » et les préférences visuelles/de partage. | L’utilisateur retrouve son espace et peut sélectionner les préférences prévues par le prototype. | Réalisé | `1178ec4`, `1db5f63`, `11f1e66` |
| PB-06 | P1 | Harmoniser les composants et les couleurs pour maintenir une interface cohérente. | Les composants répétés utilisent des variantes et des jetons de thème communs. | Réalisé | `01a905a`, `8a0c260`, `df3af3c` |
| PB-07 | P0 | Définir l’architecture backend, les règles de données, les limites de confidentialité et le contrat API. | Les règles essentielles et le modèle relationnel sont documentés et acceptés avant les tranches backend. | Réalisé / accepté | `konflux` : `4d08352`; `konflux-backend` : `e2066f1`, ADR-0001 |
| PB-08 | P0 | Établir le service backend, PostgreSQL, migrations, OpenAPI et CI reproductible. | Le projet backend possède une base exécutable, un schéma initial et une vérification CI configurée. | Réalisé | `176cd89`, `21fba14`, `4bbfadb`, merge `0e2f516` |
| PB-09 | P0 | Authentifier les utilisateurs avec Clerk et exposer les opérations de groupes/invitations. | Le serveur identifie le membre depuis son jeton et contrôle les accès aux groupes. | Réalisé côté backend; client mobile connecté | `4242e5e`, merge `9ba1233`; mobile `fd45af4`, `4f9184a` |
| PB-10 | P0 | Persister les disponibilités récurrentes et exécuter la recherche de créneaux, la proposition, les votes et la confirmation côté serveur. | Les règles sont appliquées côté backend; les choix et totaux ne divulguent pas les détails privés des agendas. | API réalisée; mobile connecté, validation bout en bout à refaire | `847f8a8`, merge `6c6285b`; mobile `26fb5cd` |
| PB-11 | P1 | Exposer les événements personnels, les éléments calendrier confirmés et les tâches par API. | Les événements et tâches peuvent être gérés par API; un plan confirmé s’affiche sans doublon calendrier. | Réalisé côté backend; événements mobiles connectés | `df4dac0`, merge `d93f684`; mobile `26fb5cd` |
| PB-12 | P0 | Ajouter Clerk au client mobile et un adaptateur de requêtes authentifiées. | Les appels mobiles obtiennent un jeton de session courant et l’envoient à l’API. | Réalisé | `fd45af4`, `4f9184a` |
| PB-13 | P0 | Remplacer les groupes simulés par les groupes et invitations du backend. | Liste, création, détail, adhésion et visibilité fonctionnent avec les comptes authentifiés. | Réalisé; les flux groupes sont documentés comme testés avec deux comptes | `4f9184a` |
| PB-14 | P0 | Relier proposition, candidats, vote, résultats et confirmation aux API de plans. | Les écrans Plans et la demande de vote du calendrier utilisent les identifiants du backend. | Code intégré; vérifier le parcours complet sur l’environnement de démonstration | `26fb5cd` |
| PB-15 | P1 | Lire les événements et plans confirmés du calendrier depuis le backend et créer les événements personnels par API. | Les éléments calendrier viennent du serveur et les événements créés y sont enregistrés. | Réalisé côté client | `26fb5cd` |
| PB-16 | P1 | Gérer les disponibilités hebdomadaires depuis le client mobile. | L’utilisateur peut lire, ajouter, modifier et supprimer ses intervalles occupés; les intervalles valides sont envoyés à l’API. | En cours dans le diff mobile non commité | Branche mobile `feat/mobile-availability-todos-api`, diff de travail au 23 déc. |
| PB-17 | P1 | Synchroniser les tâches personnelles depuis le client mobile. | L’utilisateur peut lister, créer, modifier, compléter et supprimer une tâche via l’API. | En cours dans le diff mobile non commité | Branche mobile `feat/mobile-availability-todos-api`, diff de travail au 23 déc. |

## Éléments différés

Import automatique du calendrier du téléphone, notifications, widget et déploiement du backend ne font pas partie des sprints livrés ici. Les documents du produit les présentent comme préférences ou possibilités, sans trace d’une livraison correspondante dans l’historique consulté.

## Règle de traçabilité

Chaque tâche de sprint ci-dessous cite uniquement un ou plusieurs identifiants `PB-*` de ce backlog. Les dates par semaine sont une reconstruction à partir des dates Git; la cadence exacte de chaque sprint doit être confirmée par l’équipe.
