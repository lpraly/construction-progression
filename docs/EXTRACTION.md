# Constituer un référentiel à partir des programmes officiels

Procédure pour passer d'un programme (PDF, Bulletin officiel, Eduscol) à un fichier `data/referentiels/officiel-<classe>.json`, avec l'aide de Claude et une relecture humaine.

## 1. Choisir les documents de référence

Pour chaque classe, noter : titre, adresse, date de publication ou de mise à jour. Préférer le texte du Bulletin officiel ou d'Eduscol ; les synthèses d'académie sont utiles mais secondes. Ces documents deviennent les `sources` du pack. Noter aussi l'année d'entrée en vigueur : le programme de cycle 4 est entré en application par étapes (5e en 2026, 4e en 2027, 3e en 2028), ce qui se mesure dans `annee`.

## 2. Extraire

Donner à Claude le document et la consigne ci-dessous. Garder le PDF hors du dépôt.

> Voici le programme de mathématiques de la classe de **X**. Produis le fichier JSON d'un référentiel au format de `docs/FORMAT.md`.
> - `themes` : un thème par sous-partie du programme, rangé dans l'un des cinq domaines ; objectifs d'apprentissage reformulés en une ligne chacun ; identifiants de thèmes repris des autres classes quand la notion est la même.
> - `automatismes` : uniquement ceux de la classe X. Si le document ne distingue pas les classes (colonnes perdues à l'extraction d'un tableau), mets `verifie: false` et signale-le dans `note`.
> - `demonstrations` : uniquement les propriétés que le texte demande explicitement de démontrer.
> - N'invente rien : si une information manque, laisse-la vide et dis-le.

## 3. Relire

Points de contrôle avant de passer le statut à `relu` :

- les tableaux à colonnes par classe : vérifier à l'œil dans le PDF que chaque élément est bien dans la bonne colonne ;
- comparer le nombre d'objectifs et d'automatismes avec le document, thème par thème ;
- vérifier 10 éléments au hasard contre le texte source ;
- relire les reformulations : le sens doit rester celui du programme.

## 4. Proposer une progression par défaut (facultatif)

Une fois les thèmes et les automatismes relus, on peut ajouter un champ `proposition` (voir `docs/FORMAT.md`) : une répartition annuelle de départ, avec fils rouges et automatismes rattachés aux séquences. Sans ce champ, l'outil génère une proposition simple à partir des thèmes. Une proposition n'a aucune valeur officielle : le dire dans son champ `note`.

## 5. Intégrer

1. Écrire le fichier `data/referentiels/officiel-<classe>.json` (le nom du fichier est l'id du pack).
2. `node tools/validate.mjs` doit répondre « Référentiels valides ».
3. Proposer le changement dans une pull request : le workflow valide et construit la page.

## Packs personnels

Un enseignant ou une équipe peut aussi garder un pack à part (regroupements d'automatismes, démonstrations propres) : onglet **Ressources**, bouton « Dupliquer pour modifier », puis « Exporter ». Le fichier se partage tel quel et s'importe par fichier ou par adresse `https://`. Un exemple se trouve dans `examples/pack-regroupements-5e.json`.
