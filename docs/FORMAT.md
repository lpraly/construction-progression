# Format d'un pack de référentiel

Un pack est un fichier JSON. Les référentiels officiels (`data/referentiels/officiel-<classe>.json`) et les packs personnels ont le même format. Tout est facultatif sauf `schema`, `id`, `nom` et `niveau`.

```json
{
  "schema": "progression-referentiel/1",
  "id": "officiel-5e",
  "nom": "Programme de mathématiques de 5e",
  "niveau": "5e",
  "annee": "2026-2027",
  "statut": "extrait, à relire",
  "note": "Ce qui reste à vérifier, d'où viennent les contenus.",
  "sources": [
    { "titre": "Titre du document", "url": "https://…", "date": "2026-07", "note": "Ce que contient ce document" }
  ],
  "themes": [
    { "id": "rel", "dom": "nc", "nom": "Nombres relatifs",
      "objectifs": [ { "id": "rel-1", "texte": "Définir relatif, opposé et valeur absolue" } ] }
  ],
  "automatismes": [
    { "id": "rel-3", "dom": "nc", "theme": "Nombres relatifs", "label": "Opposés et sommes de relatifs", "verifie": true }
  ],
  "groupes": [
    { "id": "g-debut", "nom": "Calcul mental de début de séance", "automatismes": ["rel-3"] }
  ],
  "demonstrations": [
    { "id": "d-tri-1", "theme": "tri", "texte": "Somme des angles d'un triangle" }
  ],
  "proposition": {
    "note": "Proposition de départ, sans valeur officielle.",
    "sequences": [
      { "id": "rel", "titre": "Nombres relatifs", "themes": ["rel"], "semaines": 3, "competences": ["Calculer", "Raisonner"] },
      { "id": "rel2", "titre": "Nombres relatifs : reprise", "themes": ["rel"], "semaines": 1, "reprise": "rel" }
    ],
    "fils": [ { "nom": "Démonstration", "desc": "Un raisonnement rédigé", "themes": [], "chaque": 3, "debut": 3 } ],
    "automatismes": [ { "id": "rel-3", "seq": "rel" } ]
  }
}
```

## Proposition par défaut (facultative)

Chaque classe propose de démarrer **à vide** ou **depuis une proposition**.

- Si le pack des thèmes contient `proposition`, c'est elle qui est chargée : une liste de séquences dans l'ordre de l'année, des fils rouges (`chaque` : toutes les N semaines à partir de la semaine `debut`) et des automatismes rattachés à une séquence.
- Sinon, l'outil en **génère une** à partir des thèmes : un thème par séquence, domaines alternés pour éviter les blocs, durée selon le nombre d'objectifs (1 à 4 semaines), les thèmes de domaine `pi` en fil rouge, et les automatismes dont `theme` porte le même nom qu'un thème.
- Sans aucun thème, aucune proposition n'est possible.

Dans la proposition, `id` désigne une séquence **de la proposition** (pas un identifiant de l'application) ; `prerequis` et `reprise` y font référence. Les semaines cumulées ne doivent pas dépasser 40.

## Champs

- `niveau` : `6e`, `5e`, `4e`, `3e`, `2de`, `1re-spe` (spécialité), `1re-tech` (technologique), `1re-sci` (enseignement scientifique), `Tle-comp` (maths complémentaires), `Tle-spe` (maths spécialité), `Tle-exp` (maths expertes), ou `*` (un pack personnel valable pour toutes les classes). Un référentiel officiel doit avoir l'id `officiel-<niveau>` et le fichier du même nom.
- `statut` (officiel) : `à extraire` (gabarit vide), `extrait, à relire`, `relu`.
- `dom` (domaine, commun à toutes les classes) : `nc` Nombres et calculs · `eg` Espace et géométrie · `dp` Organisation et gestion de données, probabilités · `pf` Proportionnalité, fonctions, analyse · `pi` Algorithmique et pensée informatique. Chaque thème de chaque classe se range dans l'un de ces cinq domaines, ce qui permet les vues sur plusieurs années.
- `verifie: false` sur un automatisme signale que son niveau de classe n'a pas été confirmé (liste du cycle entier).
- `groupes[].automatismes` : identifiants d'automatismes **du même pack**.
- `demonstrations[].theme` : identifiant d'un thème du même pack, ou vide pour « tous les thèmes ».
- Les adresses `sources[].url` doivent commencer par `https://`.

## Conventions d'identifiants

- **Thèmes** : un identifiant court et **identique d'une classe à l'autre** pour la même notion (`rel`, `rat`, `pui`, `cl`, `tri`, `prop`, `fon`…). La vue sur plusieurs classes s'appuie sur cette convention pour suivre une notion d'une année à l'autre.
- **Objectifs et automatismes** : `<thème>-<numéro>`, qui ne change plus une fois publié (les séquences enregistrées s'y réfèrent).

## Vérification

`node tools/validate.mjs` contrôle le schéma, l'unicité des identifiants, les domaines, les adresses et les références entre listes.
