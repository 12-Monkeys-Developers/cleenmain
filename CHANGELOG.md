# Version 4.0.0
## Fonctionnalités
- Réussite et échec automatiques : la carte du jet signale quand les trois dés du test (rouge et blancs) indiquent 6 ou 1, sans compter les dés d'héroïsme, d'atout ou de biotech
- Guide du système : paragraphe sur la réussite et l'échec automatiques
- Guide du système complété et illustré de copies d'écran : véhicules, suivi de combat, macros d'armes, héroïsme, mal en point, formations, atouts automatisés, primes et pénalités, relances, calcul des dégâts et armes explosives
- Fiches : le cadenas de verrouillage est remplacé par un interrupteur dans la barre de titre
- Macros d'attaque : glisser une arme dans la barre rapide crée de nouveau une macro (clic : attaque, Maj + clic : dégâts, Ctrl + clic : fiche de l'arme), y compris depuis une fiche de PJ verrouillée
- Armures : un personnage ne porte qu'une armure à la fois, bouclier mis à part, car les protections ne se cumulent pas ; porter une seconde armure est refusé avec un message, et une armure ajoutée à un personnage qui en porte déjà une va dans le sac

## Corrections
- Relance depuis le chat : le dé relancé est bien celui choisi, dans sa couleur, et le résultat du jet est mis à jour
- Relance des dégâts : les PNJ conservent leur bonus de dégâts et leur Attaque mortelle, le bonus mal en point et les armes explosives sont pris en compte ; les dés explosifs sont relancés si le nombre de 6 change
- PNJ boss mal en point : les jets Mental et Physique fonctionnent à nouveau
- Nouveau PJ : jeton lié, vision activée et disposition neutre ; compétences de base créées en même temps que le personnage, sans doublon
- Armes : une nouvelle arme est de mêlée par défaut, et les armes sans type valide sont considérées de mêlée
- Atouts à usages multiples : les cases d'usage s'affichent sans provoquer d'erreur chez les joueurs qui ne possèdent pas le personnage
- Fenêtre de jet : avec deux fenêtres ouvertes en même temps, chacune utilise ses propres réglages (modificateur, héroïsme, primes, pénalités)
- Attaque avec une arme sans compétence : un message explique comment lier la compétence, au lieu de ne rien faire
- Dégâts : les bonus à deux chiffres et les malus de la formule de l'arme sont pris en compte, et la valeur fixe d'une arme de PNJ n'est plus comptée deux fois
- Armes à plus de 3d6 : les dés supplémentaires sont lancés et ajoutés aux dégâts, comme le prévoient les règles
- Suivi de combat : ordre PJ, PNJ puis véhicules ; l'heure du monde avance de nouveau à chaque round ; plus d'erreur pour un combattant sans personnage
- Nombre de joueurs : le changer ne provoque plus d'erreur chez les joueurs connectés ; l'héroïsme maximum des PJ et la santé des PNJ des fiches ouvertes sont mis à jour aussitôt
- Relance d'un jet de jeton non lié : le jet porte sur le personnage du jeton, et non sur celui du monde ; le message du jet est signé du nom du jeton
- Relance par un joueur d'un jet lancé par le MJ (ou par un autre joueur) : la relance fonctionne quand un MJ est connecté, au lieu d'une erreur de permission
- Compétence glissée sur une arme depuis un compendium, la barre latérale ou un autre personnage : l'arme est liée à la compétence du personnage de même référence, ou à la compétence ajoutée au personnage, au lieu de rester sans compétence
- Fenêtre de jet : structure de la fenêtre d'attaque corrigée, et le portrait affiche de nouveau le nom du personnage au survol
- Jet d'atout biotech : le jet est joint au message, ce qui affiche les dés de Dice So Nice et joue le son des dés
- Atouts automatisés : les bonus de protection de plusieurs atouts s'additionnent ; une valeur saisie en texte ("2") est additionnée et non plus mise bout à bout ; un atout de bonus de dégâts sur un PNJ ne provoque plus d'erreur
- Suppression d'une compétence : les armes qui l'utilisaient en sont toutes détachées avant la suppression
- Héroïsme : un jet ne reçoit plus le dé d'héroïsme quand le point n'a pas pu être dépensé ; le jet n'est pas lancé et un message en donne la raison
- Protection : sans la formation bouclier, le bouclier protège dès que le personnage ne porte pas d'armure, même s'il en transporte une ; une armure transportée ou rangée ne l'annule plus
- Guide du système à chaque nouvelle version : l'ancien guide n'est supprimé qu'une fois le nouveau chargé, un journal du MJ portant le même nom n'est plus supprimé, le guide reste dans son dossier et garde son identifiant, ce qui préserve les liens vers lui ; avec plusieurs MJ connectés, un seul fait la mise à jour
- Protection : seule la meilleure armure portée compte, les protections des armures ne se cumulant pas ; le bouclier s'y ajoute comme avant
- Marqueur de tour : désactivé une seule fois à l'ouverture du monde, le MJ peut le réactiver
- Ouverture du monde : l'interface du MJ n'est plus bloquée au démarrage
- Fenêtre de jet : l'icône du bouton Annuler s'affiche
- Jeton non lié : sa fiche peut de nouveau être verrouillée quand celle du personnage d'origine est déverrouillée
- Infobulles du cadenas de verrouillage des fiches et de la valeur d'une compétence affichées correctement
- Langue : le système n'est fourni qu'en français, y compris lorsque Foundry est en anglais
- Fiches verrouillées : la tactique et les traits des PNJ et la description des atouts affichent les liens, jets intégrés et secrets
- Cartes de dégâts et de biotech : l'infobulle des dés s'affiche et le caractère « > » parasite disparaît
- Visibilité des jets : le mode choisi dans le chat de Foundry V14 (public, MJ, aveugle, privé) est appliqué aux cartes de jet
- Points biotech : le dé biotech s'affiche en jaune, la formule du jet est juste, et une relance garde le même dé biotech au lieu d'en ajouter un ; la relance d'une attaque avec bonus de dégâts ne plante plus
- Fiches et cartes du tchat : infobulles de Foundry au lieu des infobulles du navigateur
- Fiche de PJ déverrouillée : la case 6+ d'une arme se coche de nouveau depuis l'onglet Combat
- Fiches : les cases ont la même taille en mode Lecture et en mode Écriture
- Fiches d'acteur et d'objet : plus de roue crantée inutile dans la barre de titre
- Fiche de PNJ : plus d'espace vide entre les atouts et la biographie, et en mode Écriture les éditeurs ne masquent plus les titres Description, Équipement, Tactique et Traits ; « Défense : » reste sur une ligne et « Nouvelle compétence » et « Nouvel atout » ont la présentation de « Nouvelle arme »
- Fiches : les textes riches (biographie et notes du PJ, biographie du PNJ, description du véhicule et des objets) s'affichent en lecture et s'éditent par le bouton crayon de l'éditeur ; les notes du PJ restent modifiables fiche verrouillée
- Onglet Biographie en mode Écriture : les éditeurs s'agrandissent avec le texte, avec une hauteur minimale pour la saisie
- Fiche de PNJ : la défense sans armure s'affiche « Sans armure » au lieu de « No armor », y compris pour les PNJ existants et ceux des aventures
- Fiche de PNJ en mode Lecture : pas d'espace sous le nom quand l'activité est vide, le niveau n'est plus modifiable, et le portrait est limité à 180 × 220 pixels
- Fiche de PNJ : le texte des champs de saisie est centré
- Fiche de PNJ déverrouillée : la suppression d'une compétence fonctionne de nouveau
- Fiche de véhicule : Résistance et Protection sur une ligne, les deux dégâts sur une ligne, Vitalité/Structure seule sur sa ligne, puis Attaque, Défense et Poursuite sur une ligne ; les libellés ne sont plus coupés ; le portrait est limité à 180 × 220 pixels ; la description occupe toute la largeur et la hauteur restantes, les champs des dégâts sont plus étroits et le texte des champs est centré
- Thème sombre : le bouton crayon des zones de texte riche est de nouveau visible au survol
- Cartes de jet du tchat : le portrait reste dans le cadre arrondi du titre, et le texte du titre est centré verticalement et horizontalement
- Fiches d'objet verrouillées : la description s'affiche dans la police du texte, et le titre Description est masqué quand elle est vide
- Nettoyage : suppression du code mort (fiche inutilisée, ancienne fenêtre de jet, champ malus des armures, helpers Handlebars inutilisés ou remplacés par ceux de Foundry…)

# Version 3.2.0
- Compatibilité Foundry V14

# version 3.1.2
bug combat tracker

# Version 3.1.1
- Bug editeur

# Version 3.1.0
- Migration AppV2

# Version 3.0.0
- Modification compatibilité Foundry v13.
- ajout d'un pop-up d'information en cas d'absence de compétence d'arme

# Version 2.7.1
- Dernière version compatible V12

# Version 2.7.0
- Debug Compatibilité Foundry v12 (relances).

# Version 2.6.0
- Modification compatibilité Foundry v12.

# Version 2.5.4
- Option pour la visibilité des jets de dés du MJ.

# Version 2.5.3
- Compatibilité Foundry v.11

# Version 2.5.2
- bug: malus sur pénalité Danger
- Bug: Armes lourdes / de guerre maniées par des PNJs
- Bug: Prise en compte du modificateur aux dégâts manuel pour les PNJs

# Version 2.5.1
- Ajout d'une option pour la gestion par points d'expérience (#38)
- Tri alphabétique de l'équipement (#39)

# Version 2.5.0
- Ajout d'un nouveau type d'acteur "Véhicule"

# Version 2.4.2
- Correction sur un message d'erreur côté joueur au démarrage d'un combat
- Ajout d'un compteur anonyme de monde actif

# Version 2.4.1
- Correction d'un bug sur les jets d'attaque des PNJs

# Version 2.4.0
- Mécanique des points biotech pour World War Korea
- Suppression de l'affichage du champ malus sur l'item de type armure, le malus étant calculé automatiquement selon la catégorie
- Sur l'onglet Combat, le malus de l'armure affiché est calculé selon la catégorie de l'armure et les formations de personnage
- Correction de bugs mineurs
- Correction du bug sur la prise en compte du malus d'armure même quand l'armure n'est pas équipée
- Correction de l'édition de l'armure depuis l'onglet Combat

# Version 2.3.0
- Extension et debug de la fonctionnalité de relance
- Gestion des blessures et de l'état Mal en point pour les Boss
- Correction de bugs mineurs

# Version 2.2.1
- Correction de la relance pour les PNJs

# Version 2.2.0
- Correction du bug de la création de macro dans la hotbar : plus de double macros (celle du système et celle générique)
- Ajout des effets des atouts pour les PNJs
- Gestion de la relance pour les jets de compétence, les jets d'attaque et de dommages
- Dans l'inventaire, ajout du clic sur l'objet pour afficher la description
- Divers correctifs

# Version 2.1.0
- Automatisation de certains atouts
- les armes peuvent donner un bonus aux jets de compétence
- Amélioration de la modularité
- Les PnJs font des jets cachés
- Corrections de bugs

# Version 2.0.0
- Mise à jour pour la version 10 de Foundry
- cliquer sur le portrait d'un PNJ permet de le montrer à tous les joueurs.

# Version 1.1.4
- Déplacement du repository

# Version 1.1.3
- Support du module DiceSoNice
- Icone pour dépense des points d'héroisme

# Version 1.1.2
- Bug sur la prise en compte des bonus / malus aux jets de défense

# Version 1.1.1
- Bug de chemin d'accès

# Version 1.1.0
## Fonctionnalités
- Jets de mort et d'inconscience (lorsqu'un PJ tombe à 0 PV)
- Adaptation du combat tracker au système CEM
- Création de macros dans la hotbar pour les acteurs, les articles et les armes

## Corrections
- Bugs d'affichage des images
- Chemin d'accès au template rollDialog.html
# Version 1.0.0
Release du système

## Fonctionnalités

- Fiche de personnage
  - Mode Protégé ou Editable : en mode protégé, seuls la vitalité, l'héroïsme et les blessures sont modifiables

- Jets de dés
  - Possibilité d'ajouter un modifcateur fixe négatif ou positif de type : +2 ou -3
  - Infobulle sur les résultats des dés

- Drag'n Drop : les zones d'arrivées possibles sont
  - Les tableaux des armes et protections pour les objets de type Arme ou Armure
  - Le tableau des armes pour les objets de type Compétence
  - La page des atouts pour les objets de type Atout

- Compétences
  - Gestion dynamique des compétences
  - Prise en compte des attributs Développé (pour l'expérience) et Physique (pour la formation aux armures)
  - L'affichage en mode Protégé affiche la valeur finale de la compétence

- Héroïsme
  - Maximum en fonction du nombre de joueuses et joueurs
  - Prise en compte de Développé
  - Affichage dans le jet de dialogue des combats si le nombre de points est suffisant
  - Diminution automatique si un point d'hérîsme est utilisé

- Vitalité : prise en compte du malus si Mal en point (joueur à 0 en vitalité)

- Onglet Combat :
    
  - Protections
    - Affichage de la valeur totale de la protection entre parenthèse, avec prise en compte du bouclier
    - Au même niveau, affichage d'un nombre positif ou négatif qui indique le nombre de jets de défense où il y aura un bonus ou un malus de +2
    - Prise en compte des formations aux armures

  -	Armes
    - Choix de la compétence liée à l'arme par un drag 'n drop d'une compétence de la liste sur l'arme en mode Edition
    - Bonus aux dégâts en fonction du type d'arme
    - Prise en compte des formations pour la fenêtre de dialogue avec l'affectation automatique de primes ou de pénalités
    - Gestion des armes 6+ avec les dés de dégâts explosifs
  - Primes : Toutes les primes sont gérées
  - Pénalités : toutes les pénalités sont gérées sauf Risque qui reste à la discrétion du MJ
  - Jet d'attaque avec les dégâts combinés qui réutilisent les D6 de l'attaque
  - Jet de dégâts uniquement
		
- Onglet Atouts : possibilité de créer un atout manuellement en mode Edition, ou de faire glisser un objet de type Atout dans n'importe quel mode. La zone d'arrivée contient le titre et les atouts déjà présents.
- Onglet Equipement
- Onglet Biographie : Champ éditable accessible uniquement en mode Edition
- Onglet Notes : Champ éditable accessible même en mode Protégé

- Options du système :
  - Nombre de joueuses et joueurs : utilisé pour le calcul du maximum d'héroisme et pour les points de vie des PNJs
  - Règles avancées : permet d'activer les options uniquement disponibles dans les règles avancées

### Règles avancées
- Gestion de l'attribut Elite des PNJs : modifie les PVs, caractéristiques et compétences
- Ajout de la prime Rapidité et la pénalité Lenteur

