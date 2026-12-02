# Atelier de progression annuelle

Un outil pour aider les professeurs de mathématiques à **penser la progressivité** d'une année, de la 6e à la Terminale. Il tisse trois choses en parallèle :

- **les séquences** (chapitres, unités), que l'on réordonne par glisser-déposer, avec compétences, activités, propriétés à démontrer, objectif d'enseignement, prérequis et évaluation ;
- **les fils rouges**, des sujets repris régulièrement hors des séquences où ils sont enseignés en bloc ;
- **les automatismes**, programmés selon le principe RETA (répéter, étaler, se tester, alterner).

Les visuels (calendrier, présence de chaque domaine, grille des automatismes, vue sur un cycle, le collège ou le lycée) servent à repérer les contenus massés et les notions qui disparaissent trop longtemps.

## Utiliser l'outil

- **En ligne** : ouvrir l'adresse GitHub Pages du dépôt (voir « Publier » plus bas).
- **Hors connexion** : enregistrer la page (clic droit, « Enregistrer sous ») ou ouvrir `dist/index.html` après un build. L'outil tient en un seul fichier HTML.

Aucune donnée n'est envoyée sur un serveur. Tout reste dans le navigateur.

## Garder et reprendre son travail

L'onglet **Exporter** propose trois sorties :

| Sortie | Contenu | Pour reprendre |
|---|---|---|
| Page autonome (`.html`) | L'outil complet **et** votre progression, avec ses visuels | Ouvrir le fichier |
| Sauvegarde (`.json`) | Toutes les classes et vos packs | « Ouvrir une sauvegarde… » dans l'outil |
| Tableau (`.csv`) | Les colonnes du modèle Excel, semaine par semaine | Lecture seule, dans Excel |

Le navigateur garde aussi automatiquement le travail en cours, sur l'ordinateur utilisé.

## Démarrer une classe

Chaque classe (de la 6e à la Terminale) se construit séparément. Au premier accès, deux choix :

- **Page vierge** ;
- **Proposition par défaut** : celle que fournit le référentiel de la classe ; à défaut, une proposition générée à partir des thèmes (un thème par séquence, domaines alternés). Elle reste modifiable. Elle n'est possible que si la classe a des thèmes, c'est-à-dire un référentiel ou un pack.

On peut repartir de la proposition ou vider la classe depuis l'onglet Exporter.

## Sources officielles et ressources

Les thèmes, objectifs, automatismes et démonstrations proposés viennent de **packs**. Le pack officiel d'une classe se trouve dans `data/referentiels/officiel-<classe>.json`. L'onglet **Ressources** permet, pour chaque type de ressource, de choisir une autre source, de dupliquer un pack pour le modifier (regrouper des automatismes, ajouter des démonstrations), d'importer un pack (fichier ou adresse `https://`) et de l'exporter.

État des référentiels fournis :

| Classe | Statut |
|---|---|
| 6e | extrait du programme de cycle 3, **à relire** |
| 5e, 4e, 3e | extraits du programme de cycle 4 et du tableau des automatismes par classe, **à relire** |
| Seconde | extrait du programme de seconde GT, **à relire** |
| Première · spécialité, technologique, enseignement scientifique | extraits des programmes officiels, **à relire** |
| Terminale · complémentaires, spécialité, expertes | **à extraire** (gabarits vides) |

Le texte officiel fait foi. Voir `docs/EXTRACTION.md` pour constituer ou mettre à jour un référentiel, et `docs/FORMAT.md` pour le format.

## Développer

Node 18 ou plus récent, sans dépendance.

```bash
node tools/validate.mjs   # vérifie les référentiels
node tools/build.mjs      # produit dist/index.html (fichier unique)
```

Organisation : `src/` (page, styles, code), `data/referentiels/` (référentiels officiels), `examples/` (exemple de pack personnel), `tools/` (validation, build), `docs/`.

## Publier sur GitHub Pages

1. Créer un dépôt sur GitHub, puis pousser ce dossier sur la branche `main`.
2. Dans le dépôt : **Settings → Pages → Build and deployment → Source : GitHub Actions**.
3. Le workflow `.github/workflows/pages.yml` valide les données, construit la page et la publie à chaque envoi sur `main`. L'adresse est de la forme `https://<compte>.github.io/<dépôt>/`.

## Licence

À choisir par le dépôt (code) ; les textes des programmes officiels restent soumis à leurs propres conditions de réutilisation, à vérifier avant de les republier.
