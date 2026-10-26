# Clé en main — audit du 2026-10-26 : ce qu'il reste à corriger

Ce document croise les défauts relevés lors de l'audit du système (version 3.2.0, Foundry V14) avec l'analyse des modules `cleenmain-*` installés. Il ne retient que ce qui est **réellement à corriger dans le système**.

Aucun module ne corrige ni ne remplace une méthode du système. Ils ne font que modifier `game.cleenmain.config` et des réglages, et apporter leur propre contenu. Un défaut que le contenu d'une aventure rend invisible reste donc un défaut pour quiconque crée ses propres documents.

La fixture E2E (`foundry-e2e`, monde `cle-en-main`) n'a aucun module actif : les 6 défauts confirmés viennent du seul système.

## Modules analysés

| Module | Modifie le système ? |
|---|---|
| `cleenmain-worldwarkorea` | Oui : héroïsme maximum, Combat au contact et à distance au lieu de Combat, règles avancées forcées, bascule biotech, CSS des fiches |
| `cleenmain-dnd5e-paxelfica` | Oui : Combat au contact et à distance, règles avancées forcées, fenêtres d'aide sur l'héroïsme et l'état mal en point remplacées |
| `cleenmain-roidesgobelins` | Non (lit seulement `numberOfPlayers`) |
| `cleenmain-cthack-limbes` | Non (`modif-system.mjs` est vide) |
| `cleenmain-2012` | Module V10, ne fonctionne plus en V14 |

## Ce que les modules expliquent : à conserver, pas à corriger

- **Réglage caché `pointsbiotech`** : il sert à World War Korea, qui l'active depuis son onglet et utilise l'effet d'atout `biotech_profile`. À garder, mais ses libellés doivent être traduits (point 15).
- **Les PJ ont 24 compétences avec World War Korea ou Pax Elfica** : c'est voulu.
- **Contraintes d'API à respecter pendant les corrections** :
  - `game.cleenmain.config` doit rester modifiable au hook `init`, car World War Korea et Pax Elfica y modifient `skills`, `max_heroism` et `infoTemplate`.
  - Les clés `pointsbiotech` et `advancedRules`, ainsi que les références de compétences (`reference`), ne doivent pas changer.
  - Si la configuration est déplacée vers `CONFIG.CLEENMAIN`, il faut garder `game.cleenmain.config` comme alias.

## P1 — Règles fausses ou inertes en jeu — ✅ corrigé le 2026-10-26

Les 6 défauts ont été confirmés en E2E puis corrigés, un commit par point : `138a643` (2), `31034f7` (6), `c61e9af` (4), `139797f` (5), `49d48e4` (3), `15bd406` (1). Leurs tests dans `foundry-e2e/e2e/cleenmain/audit.spec.mjs` sont devenus des tests de non-régression (24/24).

Choix retenus :
- **Point 1** : seuls les 3 dés de base (rouge et blancs) comptent. Les dés d'héroïsme (bronze), d'atout (vert) et de biotech sont exclus. La relance depuis le chat retrouve désormais le dé par sa position et le relance dans sa couleur.
- **Point 3** : un seul calcul pour l'attaque et la relance. Les jets annexes sont marqués de leur origine. Les dés explosifs sont relancés pour le nouveau nombre de 6 si ce nombre change, et conservés sinon. La relance recalcule aussi le total du jet d'attaque, qui restait figé quand le message contenait plusieurs jets.
- **Point 5** : le jeton et les compétences sont posés dans `CemBaseActor._preCreate`, qui remplace le hook `createActor`. Cela règle aussi le P2-10.

| # | Défaut | Fichier | Lien avec les modules |
|---|---|---|---|
| 1 | Réussite et échec automatiques jamais détectés, ni affichés. `_isTriple` compare des objets à un nombre et ne regarde que `dice[0]`. Le sens est inversé par rapport aux règles (fiche 2 : « automatiquement ratée si tous les dés indiquent 1, automatiquement réussie si trois dés indiquent 6 »), et le dé d'héroïsme n'est pas pris en compte | `module/common/rolls.js:807`, `templates/chat/roll-result.hbs` | Aucun : touche tout le monde |
| 2 | Jets « mal en point » du boss PNJ inertes (`badshapeRoll` au lieu de `badShapeRoll`) | `templates/sheets/npc.hbs:189-190` | **Visible** sur les 82 boss des aventures |
| 3 | La relance de dégâts d'un PNJ perd le bonus de dégâts et l'Attaque mortelle. L'arme explosive est commentée et le bonus « mal en point » est perdu | `module/item/base-item.js:352-396` | Aucun : les 4 aventures sont touchées |
| 4 | L'effet d'atout `boon_uses` écrit en base pendant `prepareBaseData` | `module/actor/base-actor.js:445-456` | **Déclenché** par le contenu (9 atouts dans Pax Elfica, Le roi des gobelins et World War Korea) |
| 5 | Un PJ créé a un jeton non lié, sans vision et hostile (`token.*` au lieu de `prototypeToken.*`) | `module/common/hooks.js:11-18` | Masqué pour les 111 PJ fournis, pas pour les PJ créés |
| 6 | Une arme neuve a `system.type = "1d6"` | `module/data/weapon.mjs` | Masqué : les armes des PJ fournis ont un type |

## P2 — Robustesse — ✅ corrigé le 2026-10-26

Ces points avaient été relevés à la lecture du code. Ils sont corrigés, un commit par point : `a217026` (14), `51b6f26` (12), `a5920a3` (13), `348622b` (8), `5e466a2` (7), `9ccb420` (11), `ed25e10` (9). Le point 10 avait été traité avec le P1. Tests E2E dans foundry-e2e `9ad21eb` (29/29).

Choix retenus :
- **Point 9** : au-delà de 3d6, les 3 dés de l'attaque sont utilisés et les dés supplémentaires sont lancés et ajoutés (fiche 3 des règles), en dés explosifs si l'arme l'est. Ce jet est conservé à la relance.
- **Point 13** : le marqueur de tour est désactivé une seule fois par monde, par le MJ, au premier chargement (réglage caché `turnMarkerDisabled`). Le MJ peut ensuite le réactiver.
- **Trouvés en chemin** : `nextRound` n'avançait plus l'heure du monde et n'appelait plus le hook `combatRound` (corrigé avec le point 11) ; une valeur seule d'arme de PNJ (`+2`) était comptée deux fois (corrigé avec le point 9).

Description initiale des points :

7. **Dialogue de jet**
   - Il lit ses champs via `document.querySelectorAll` sur toute la page : deux dialogues ouverts en même temps mélangent leurs valeurs.
   - L'héroïsme est dépensé sans `await`.
   - Fichier : `rolls.js`.
8. **`_attackRoll` plante** quand l'arme n'a pas de compétence, par exemple depuis une macro (`rolls.js:531`).
9. **Les regex de dégâts ne lisent qu'un seul chiffre** : `1d6+10` donne +1, et `4d6` donne 0 dé.
10. ~~**Le hook `createActor` doit devenir un `_preCreate`**~~ : ✅ fait avec le point 5 du P1 (`139797f`).
11. **Combat** (`module/combat/`) :
    - `_sortCombatants` renvoie `undefined` entre un PNJ et un véhicule.
    - Le suivi plante si le flag `world.hasActed` est absent.
    - `nextRound` lance ses `setFlag` sans `await`.
    - `Combatant._onCreate` s'exécute sur chaque client.
12. **Statistiques** : chaque `ready` du MJ envoie un `$.ajax` synchrone, qui bloque l'interface. Il faut passer à un `fetch` asynchrone dans un `try/catch`, sur le modèle de `systems/penombre/penombre.mjs:85-108`. Fichier : `cleenmain.js:93-101`.
13. **Le `ready` écrase `combatTrackerConfig.turnMarker`** à chaque chargement, au détriment du choix de l'utilisateur. Il ne faut le faire qu'une fois, par exemple via une migration ou un flag.
14. **Supprimer l'`eval`** de `getSystemData` (`base-item.js:23`), au profit de `foundry.utils.getProperty`.

## P3 — Traduction, gabarits, API dépréciées

15. ✅ **Traduction** — corrigé le 2026-10-26 (`c9d7600`) : `en.json` supprimé, le manifeste fait pointer l'anglais sur `fr.json` ; textes en dur passés en clés (réglages Biotech et visibilité des jets de PNJ, textes d'aide `help.*`, bouton Annuler, placeholder du nom) ; `label.value` ajoutée, `label.unlock_sheet` renommée `label.unlockSheet`, que les fiches utilisent toutes ; icône du bouton Annuler en classe. Description initiale :
    - La langue `en` pointe sur `fr.json` : il faut un vrai `en.json`.
    - Plusieurs chaînes sont en dur en français : `visibiliteJetsPNJ`, `pointsbiotech`, « Abandonner ».
    - Deux clés sont absentes : `CLEENMAIN.label.unlockSheet` et `CLEENMAIN.label.value`.
    - L'icône du bouton Annuler est passée en HTML (`rolls.js:118`).
16. ✅ **Texte riche** — corrigé le 2026-10-26 (`fa369df`) : tactique, traits et atouts enrichis ; descriptions des objets rangées dans `context.enrichedItems` au lieu de `item.system.descriptionhtml` ; helper `_enrich` (relativeTo, secrets). Description initiale : **Texte riche affiché sans enrichissement** dans `bio.hbs:41,47` et `boons.hbs:29` : les liens `@UUID` n'y fonctionnent pas. Il faut passer par `TextEditor.enrichHTML`, et ne plus modifier `descriptionhtml` sur les objets.
17. ✅ **`>` parasite** — corrigé le 2026-10-26 (`d7c2e7e`) : c'était une balise fermante en trop qui vidait l'infobulle et cassait la structure de la carte ; infobulle échappée dans l'attribut. Description initiale : **Un `>` parasite** traîne dans `biotech-roll-result.hbs` et `damage-roll-result.hbs`.
18. ✅ **`messageMode`** — corrigé le 2026-10-26 (`1fd65ee`) : `core.messageMode`, valeurs `public`/`gm`, option `messageMode` de `ChatMessage.create` ; switch maison supprimé. Description initiale : **`core.rollMode` est déprécié** au profit de `core.messageMode` (retrait prévu en V16). Le `rollMode` posé dans les données du message est ignoré.
19. ✅ **Champs internes de `Roll`** — corrigé le 2026-10-26 : `f36777e` supprime un risque de plantage introduit au P1-3 (`_evaluateTotal` sur un jet avec dé biotech collé sans opérateur) ; `f70477b` construit le dé biotech par `Roll.fromTerms` (jaune, précédé d'un `+`, conservé à la relance, anciens messages reconnus), unifie la relance (jet reconstruit puis pool refait) et remplace les lectures de `_total` par `.total`. Description initiale : privés `_total` et `_formula`** des jets : à remplacer par l'API publique.
20. **Faute de frappe à vérifier** : `langage` au lieu de `language` dans le groupe mental de `npcSkills` (`module/common/config.js:50`).

## P4 — Nettoyage et outillage

21. **Code mort à supprimer** — traité le 2026-10-26, un commit par cas (changelog `381a4b8`) :
    - ✅ `macros.js` : **pas du code mort mais une fonctionnalité perdue** (hook `hotbarDrop` retiré par erreur en novembre 2022, `719cc15`). Restaurée en la modernisant le 2026-10-26 (`4c22d9a`), armes de la fiche de PJ rendues glissables (`ea15633`).
    - ✅ La fiche enregistrée pour le type `biodata`, qui n'existe pas (`2809724`).
    - ✅ Les actions `_editHTML`, jamais définies (`e72ae3e`).
    - ✅ Le bloc de Dialog V1 commenté (`ac8d35f`).
    - ✅ Le champ `armor.malus`, jamais lu (`a782b3e`).
    - ✅ `templates/user_guide_fr.html`, inutilisé : supprimé le 2026-10-26 (`e4311eb`), son contenu est dans le compendium.
    - ✅ Le code dupliqué : `getArmorMalus` (`7cc4f3d`) et les nombres écrits en toutes lettres, avec la couleur des boutons de relance tirée du dé (`d516a01`).
    - ✅ Trouvés en vérifiant : la classe `Skills` et les surcharges vides de `CemBaseItem` (`65350ed`), 16 helpers Handlebars inutilisés (`c9e0b55`).
22. **Outillage** — traité le 2026-10-26 :
    - ✅ Ajouter un lint (`b426a83`) : `npm run lint`, configuration de Chiens de guerre et CO2, Prettier sans points-virgules (choix de l'utilisateur). Premier passage : 1 440 erreurs de mise en forme Prettier et 268 avertissements. Code reformaté dans un commit à part (`7d519ec`, points-virgules retirés, arbres syntaxiques identiques) : plus d'erreur, 253 avertissements.
    - ✅ Rendre relatifs à la configuration les chemins surveillés par gulp (`2367183`) : `less/**/*.less`.
    - ✅ Retirer `npm` des `dependencies` (`ba816ce`).

## Guide (`src/packs/userguide`)

✅ **Guide reconstruit le 2026-10-26** (`f5f5a47`) sur le modèle de Chiens de guerre : pages `guide/html/fr/*.html` (introduction, options, personnage, objets, pnj, jets) et `guide/build-guide.mjs` (`npm run guide`) qui produit `src/packs/userguide` avec des identifiants fixes ; nom et identifiant du journal inchangés (`_showUserGuide`). ✅ **Points 23 et 24 traités le 2026-10-26** : pages complétées, deux pages ajoutées (vehicules, combat), 27 copies d'écran dans `assets/guide` prises par `foundry-e2e/e2e/cleenmain/guide-screenshots.spec.mjs` (`npm run guide:cleenmain`), qui vérifie aussi le rendu du guide (images chargées, liens résolus).

23. **Corriger ce qui est obsolète** :
    - Ajouter l'option de visibilité des jets de PNJ, absente du compendium.
    - Le champ malus des armures a disparu : le malus est désormais déduit de la catégorie et de la formation.
    - « Montrer le portrait » passe désormais par le menu d'en-tête du cœur.
    - Les PNJ ont 5 compétences, et non 4.
    - Les atouts peuvent avoir jusqu'à 3 cases d'usage.
24. **Documenter ce qui manque** :
    - Véhicules, XP, relances, bonus de dégâts.
    - Jets « mal en point », armes explosives, formations.
    - Effets d'atouts automatisés, suivi de combat, bouton d'héroïsme, fenêtres d'aide, Prudence et Danger.

## Hors système : dans les modules, pour information

- **World War Korea et Pax Elfica** appellent `game.settings.set("cleenmain", "advancedRules", true)` au `ready` sans vérifier que l'utilisateur est MJ.
  - Fichiers : `cleenmain-worldwarkorea.mjs:68` et `pax.mjs:68`.
  - Conséquence probable : une erreur de permission pour les joueurs à chaque connexion.
  - Correctif : ajouter `if (game.user.isGM)` et n'écrire le réglage que s'il diffère.
- **`cleenmain-2012`** est un module V10 qui ne fonctionne plus en V14 : son pack est au format NeDB `.db` et il utilise des API supprimées. Il faut le porter ou l'abandonner.

## Ordre suggéré et vérification

- **Ordre** : P1 d'abord, un commit par défaut. Pour chaque défaut corrigé, retirer le `test.fail()` correspondant dans `foundry-e2e/e2e/cleenmain/audit.spec.mjs`. Ensuite P2, en ajoutant un test E2E par point quand c'est faisable (points 7, 8, 9, 10 et 11), puis P3 et P4.
- **Vérification** :
  - Lancer `cd foundry-e2e && TARGET_SYSTEM=cleenmain npm run test:e2e` avant et après chaque lot. Le résultat attendu est 16/16 sans aucun `test.fail()` une fois P1 terminé.
  - Faire un contrôle en jeu avec World War Korea puis Pax Elfica actifs, pour vérifier que les 24 compétences, l'héroïsme maximum, les fenêtres d'aide et la bascule biotech fonctionnent toujours.
