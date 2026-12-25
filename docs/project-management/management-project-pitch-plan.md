# Konflux — Plan de présentation de gestion de projet

**État :** version de travail à valider par les deux membres avant de préparer le PowerPoint.  
**Durée visée :** 10 min 45 s à 11 min 30 s, démonstration comprise.  
**Cadre de preuve :** les backlogs et sprints sont reconstruits à partir des fonctionnalités, des documents et des historiques Git des dépôts mobile et backend. Ils ne doivent pas être présentés comme des tableaux remplis en temps réel pendant le projet.

## 1. Objectif de l’oral

Respecter le sujet de gestion : présenter brièvement l’application, puis expliquer concrètement comment deux étudiants ont organisé le travail, priorisé, livré des incréments, échangé avec la partie prenante académique, adapté leur cadence et appris de cette expérience.

La question directrice sera : **comment notre organisation itérative nous a-t-elle aidés à transformer une idée de coordination de groupe en application mobile et API, tout en nous adaptant à nos contraintes d’étudiants ?**

## 2. Positionnement méthodologique proposé

Présenter la démarche comme une **approche Agile itérative avec un rythme de sprints d’environ une semaine, inspirée de Scrum et adaptée au contexte étudiant**. Ne pas revendiquer Scrum strict : les réunions quotidiennes n’ont pas été tenues.

Le cycle décrit par l’équipe est le suivant :

1. **Journée de cours / revue :** montrer le livrable préparé, recueillir les remarques du professeur de mobile et vérifier si le résultat répond au besoin.
2. **Bilan et rétrospective :** revenir sur ce qui a avancé, les difficultés et les ajustements utiles.
3. **Planification :** choisir et prioriser les éléments à viser pour l’itération suivante à partir du backlog.
4. **Travail pendant la semaine :** les deux développeurs se synchronisent occasionnellement, soit environ trois jours après le début, soit une fois dans la semaine selon la complexité.
5. **Préparation de la revue :** la veille du cours, essayer le livrable et relever les problèmes avant de le présenter.

Cette organisation est une boucle : retour → ajustement du backlog/priorités → sprint → essai du livrable → nouvelle revue. Le calendrier de cours donnait le point de synchronisation principal; le travail technique continuait entre les séances.

## 3. Rôles et origine du produit

| Personne / rôle | Contribution à raconter |
| --- | --- |
| **Dev A — initiateur de l’idée et développeur** | A exprimé le besoin, l’envie et l’idée de Konflux. Au début du projet, il a porté le point de vue du besoin utilisateur; ensuite il a participé à la réalisation comme développeur. |
| **Dev B — développeur et Product Owner** *(attribution proposée à confirmer)* | A challengé la faisabilité avec Dev A, aidé à formuler les premiers éléments du backlog, puis a représenté le rôle de PO pour tenir et prioriser le backlog. Il a aussi contribué au développement. |
| **Professeur de mobile — partie prenante académique** | A reçu la présentation initiale du concept puis a donné des retours/validé les livrables lors des échanges de cours. Il n’est pas présenté comme PO : le rôle PO reste dans l’équipe. |

### Déroulement initial

- **Semaine de démarrage :** Dev A expose le besoin et la vision; Dev B examine la faisabilité et structure un premier backlog en discussion avec Dev A.
- Les deux développeurs présentent ensuite l’idée, le produit et le premier plan au professeur de mobile pour le confronter à un regard académique.
- Après ce cadrage initial, les deux membres travaillent comme développeurs; Dev B conserve le rôle de PO/backlog steward et l’équipe prend ensemble les décisions importantes sur le parcours, les priorités et ce qui est réalisable dans les semaines suivantes.

**À valider avant les slides :** Dev B est attribué ici comme PO parce qu’il a initié la structuration du backlog dans le récit. Si le PO était l’autre membre, inverser Dev A et Dev B dans cette section et dans la répartition de parole. Remplacer les pseudonymes par vos noms réels.

## 4. Backlog et planification

Le [Product Backlog reconstitué](management-product-backlog.md) liste les besoins produit par priorité, état et trace. Les [Sprint Backlogs reconstitués](management-sprint-backlogs.md) regroupent les éléments du backlog en livrables hebdomadaires. Chaque tâche de sprint cite un identifiant `PB-*` du Product Backlog.

La planification racontée à l’oral :

- commencer par matérialiser l’idée avec des wireframes/écrans et un prototype mobile;
- livrer les grands parcours visibles (calendrier, groupes, plans) et leurs comportements simulés;
- rendre les données et les règles plus claires;
- concevoir le contrat API et le backend;
- connecter les parcours mobiles par tranches (authentification, groupes, plans, calendrier, puis données personnelles).

L’historique Git sert de preuve de l’ordre d’implémentation et des livrables, mais ne permet pas à lui seul de reconstituer les conversations, les critères de sprint ou la répartition exacte du travail de chaque personne.

## 5. Structure proposée pour l’exposé

| Diapo | Temps | Intervenant·e | Contenu | Preuve / visuel |
| --- | ---: | --- | --- | --- |
| 1. Konflux et l’équipe | 0:35 | Dev A | Présenter les deux membres et la question de gestion : comment organiser un projet à deux. | Icône ou capture réelle de l’application; noms réels. |
| 2. Besoin et objectif | 1:05 | Dev A | Trouver un moment commun est difficile; partager tout son agenda pose un enjeu de confidentialité. Konflux aide un groupe à proposer, choisir et confirmer un horaire. | Petit scénario d’usage + écran calendrier/groupe. |
| 3. Fonctionnalités et parcours | 1:00 | Dev A | Créer/rejoindre un groupe → proposer une activité → chercher des créneaux → voter → confirmer → retrouver le plan au calendrier. Distinguer les fonctionnalités connectées des fonctions à revérifier. | Diagramme de parcours et 2–3 captures. |
| 4. Démarrage, rôles et méthode | 1:25 | Dev A | Idée initiale, faisabilité et premier backlog, présentation au professeur; Dev B PO et les deux membres développeurs; professeur comme partie prenante académique. | Schéma simple des rôles et de la boucle hebdomadaire. |
| 5. Comment nous planifiions | 1:40 | Dev A | À la revue de cours : retour et bilan, puis choix des priorités du prochain sprint; synchronisations occasionnelles pendant la semaine; essai la veille. | Extrait des backlogs reconstitués; légende indiquant qu’ils sont reconstruits depuis Git. |
| 6. Product Backlog | 1:10 | Dev B | Expliquer les priorités et la traçabilité PB; distinguer le travail réalisé, connecté et encore en cours. | Extrait synthétique du backlog produit. |
| 7. Sprint Backlogs | 1:20 | Dev B | Prototype mobile, groupes/plans, design system, modèle de données, backend et intégrations mobiles; préciser que les semaines sont reconstituées depuis Git. | Frise Oct.–Déc. avec livrables et quelques hashes de merges. |
| 8. Exemple d’une boucle | 1:10 | Dev B | Prendre groupes → backend : prototype, besoin d’identité/invitations, API/Clerk, connexion client et essai avec deux comptes. Ajouter un retour réellement vécu, s’il est confirmé. | Avant/après ou capture réelle; récit à valider par l’équipe. |
| 9. Résultats et limites | 1:05 | Dev B | Distinguer les incréments livrés des disponibilités/tâches encore en cours et du parcours complet à revérifier. | État réalisé / en cours / différé; ne pas déduire un test réussi d’un commit. |
| 10. Bilan | 1:05 | Dev B | Apports, compétences acquises et une amélioration à apporter si le projet recommençait. | Trois leçons courtes liées à votre expérience. |

**Total indicatif : 11 min 35 s.** Ajuster en répétition pour rester sous les 12 minutes, questions exclues.

**Répartition des prises de parole dans le PowerPoint détaillé :** Dev A présente les diapositives 1 à 5, puis passe la parole à Dev B, qui présente les diapositives 6 à 10. Les notes comptent environ 429 mots pour A et 433 pour B; la démonstration et le rythme oral sont à chronométrer en répétition.

## 6. Proposition de récit pour la diapo 7

Cette version s’appuie sur les journaux, et doit être enrichie de votre souvenir du feedback réel :

1. **Besoin :** les groupes et invitations étaient nécessaires avant de planifier ensemble.
2. **Point de départ :** les écrans et données de groupes existaient d’abord dans le prototype mobile.
3. **Décision de gestion/architecture :** traiter identité, groupe, adhésion et confidentialité comme une première tranche backend; discuter les contrats entre API et client.
4. **Incrément :** créer les API authentifiées Clerk, puis connecter le client mobile aux groupes.
5. **Résultat observable :** le guide d’intégration mobile documente une vérification du flux groupes avec deux comptes; le commit mobile `4f9184a` marque l’intégration.
6. **À ajouter par l’équipe :** le vrai obstacle ou retour reçu, la décision prise et qui a pris en charge quelle partie. Ne pas remplacer ce souvenir par une difficulté théorique.

## 7. Difficultés et apprentissages possibles à confirmer

Les notes de préparation existantes mentionnent des exemples techniques : configurer l’adresse API accessible depuis le téléphone, diagnostiquer le retour Clerk/les jetons, et attendre le premier build Docker pendant le téléchargement Maven. Avant de les présenter comme vécus, confirmer avec les deux membres qu’ils correspondent à votre expérience réelle.

Apprentissages possibles, à reformuler avec vos mots :

- commencer par un prototype a rendu le parcours discutible avant d’engager le backend;
- les règles de confidentialité et les dépendances API ont dû être clarifiées au moment de la persistance;
- connecter les tranches progressivement a fait apparaître les problèmes d’authentification et de réseau;
- le rythme étudiant demandait des synchronisations courtes et adaptées au travail de la semaine;
- pour recommencer, vous pourriez écrire des critères d’acceptation et garder des notes de décision/revue plus régulièrement.

## 8. Statut à annoncer sans exagération

- Le backend comprend des tranches de groupes, disponibilités/plans, calendrier et tâches fusionnées jusqu’au **22 décembre 2026**.
- Le client mobile a connecté les groupes, les plans (proposition/vote/confirmation) et les éléments calendrier dans les commits visibles jusqu’au **21 décembre 2026**.
- L’intégration mobile des tâches et disponibilités hebdomadaires apparaît dans le diff courant de la branche `feat/mobile-availability-todos-api`, mais n’est pas encore un commit dans les preuves consultées. La présenter comme **en cours**, puis ne la montrer comme livrée qu’après revue, vérification et commit.
- Le guide d’intégration décrit l’essai groupes avec deux comptes. Le code contient des tests d’intégration backend; en l’absence d’un résultat récent consulté, ne pas dire « CI verte » ni « parcours complet bout en bout testé ».
- Le travail actuel a un diff déjà présent dans le dépôt mobile; distinguer ce travail en cours des incréments antérieurs déjà commités.

## 9. Preuves à rassembler pour le PowerPoint (après validation de ce plan)

- Une capture réelle et lisible de l’application à son état de démonstration.
- Une frise des commits/merges issus des deux dépôts, avec quelques jalons représentatifs plutôt que tous les hashes.
- Un extrait lisible du Product Backlog et des Sprint Backlogs, marqué « reconstitution rétrospective depuis l’historique Git ».
- Une capture ou un enregistrement réel du test groupe à deux comptes si disponible.
- Un résultat de CI ou de test seulement s’il a été vérifié à jour.
- Le problème technique choisi et sa trace réelle (commit, capture ou récit confirmé).
- Une diapo « réalisé / en cours / différé » qui correspond à l’état vérifié au moment de la répétition.

## 10. Questions de validation des deux membres

1. Dev B était-il bien le PO responsable du backlog? Sinon, inverser l’attribution.
2. Les échanges initiaux avec le professeur se sont-ils bien déroulés dans la première semaine, et quel feedback concret faut-il raconter?
3. La cadence « classe = revue/bilan/planification, synchronisation en semaine selon besoin, essai la veille » décrit-elle fidèlement les réunions?
4. Les semaines de sprints reconstruites dans `management-sprint-backlogs.md` correspondent-elles suffisamment au calendrier de cours? Corriger les bornes si vous les connaissez.
5. Quel obstacle avez-vous réellement rencontré et réglé? Quel membre a conduit chaque partie du récit?
6. Quelle tranche est fiable à démontrer sur la version finale et quel est le statut réel de PB-16/PB-17?
7. Quelles sont les deux améliorations de gestion que vous mentionnerez si vous recommenciez?

## 11. Références de travail

- Sujet de l’épreuve : [`gestion-mdversion.md`](../../../gestion-mdversion.md).
- Backlog produit : [`management-product-backlog.md`](management-product-backlog.md).
- Backlogs de sprint/plannings : [`management-sprint-backlogs.md`](management-sprint-backlogs.md).
- Parcours utilisateur : [`group-planning-flow.md`](../group-planning-flow.md) (des passages sont anciens; le statut d’intégration récent est décrit dans les deux docs suivants).
- Intégrations mobile : [`groups-api-integration.md`](../groups-api-integration.md) et [`plan-api-integration.md`](../plan-api-integration.md).
- Jalons backend : [`backend-implementation-plan.md`](../../../konflux-backend/docs/backend-implementation-plan.md), ADR et tests d’intégration.

**Le PowerPoint reste volontairement non créé à ce stade : il sera préparé à partir de cette version après validation et corrections de l’équipe.**
