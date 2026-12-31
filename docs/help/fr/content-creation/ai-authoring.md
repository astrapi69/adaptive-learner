# Créer des leçons avec une IA

Une IA de chat peut écrire une leçon pour vous, mais seulement si elle connaît le format de leçon. La plupart des IA de chat ne lisent que des adresses web publiques, un chemin de fichier dans ce dépôt ne leur sert donc à rien. Cette page indique les adresses publiques à lui transmettre, un prompt à copier et comment vérifier le résultat avant de l'utiliser.

---

## Quels liens publics donner à l'IA

Collez ces adresses dans le chat :

- **Guide du format** (résumé champ par champ du fichier de leçon) : <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/docs/LESSON-FORMAT.md>
- **JSON Schema** (la définition lisible par machine, autorité finale sur les noms de champs et les types) : <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/schema/lesson.schema.json>
- **Leçon d'exemple** (une petite leçon valide dont copier la forme) : <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/sets/en/es-a1/lessons/01-example.json>

Si l'IA ne peut pas ouvrir de liens, collez plutôt le contenu des trois fichiers dans le chat.

## Prompt de génération

Copiez le prompt, remplacez les mots entre crochets et envoyez-le :

```text
Tu écris une leçon pour l'application d'apprentissage Adaptive Learner.
Lis d'abord ces trois fichiers publics et suis-les exactement :
1. Guide du format : https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/docs/LESSON-FORMAT.md
2. JSON Schema : https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/schema/lesson.schema.json
3. Leçon d'exemple : https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/sets/en/es-a1/lessons/01-example.json

Tâche : écris une leçon sur [SUJET] pour des apprenants qui parlent [LANGUE DES EXPLICATIONS]. Niveau : [NIVEAU]. Domaine : [language, ou le domaine thématique]. Pour une leçon de langue, la langue apprise est [LANGUE CIBLE].

Règles :
- Réponds uniquement par un fichier JSON, dans un seul bloc de code, sans texte autour.
- Le fichier doit être valide selon le JSON Schema. N'utilise aucune clé que le schéma ne définit pas.
- Les champs obligatoires de premier niveau sont `id`, `title` et `steps`. Ajoute `description`, `domain`, `source_language`, `target_language`, `estimated_minutes` et `cards` comme le décrit le guide du format.
- Tous les ids sont de courts slugs en kebab-case, uniques dans leur genre. L'`id` de la leçon correspond au nom de fichier sans `.json`.
- Au moins une étape de théorie avec un `body` en Markdown et au moins cinq exercices d'au moins deux types différents.
- Chaque entrée de `card_ids` désigne une carte qui existe dans `cards`.
- `free_text` a au moins deux réponses acceptées, `matching` au moins trois paires, `multiple_choice` au moins deux options dont exactement une correcte.
- N'ajoute ni champs `stable_id` ni clé `$schema`.
- Écris de vrais caractères (ä, é, ñ, ß), jamais de substituts ASCII.
- Pour une leçon de langue, la langue apprise et la langue des explications doivent être différentes.
- N'énonce que des faits dont tu es sûr. En cas de doute, omets l'élément.
```

## Vérifier le résultat avant de l'utiliser

- Lisez la leçon vous-même. Une IA peut inventer des faits ou n'accepter qu'une seule de plusieurs réponses correctes ; le contenu relève de votre responsabilité.
- L'application vérifie le format quand vous importez la leçon (voir plus bas). Avant de publier des leçons sous forme de set, copiez en plus le [modèle de contenu](https://github.com/astrapi69/adaptive-learner-content-template), placez le fichier dans un set et lancez `make validate` (structure et schéma) et `make lint` (les règles du moteur et les seuils de qualité). Les deux sont décrits dans son [guide de démarrage](https://github.com/astrapi69/adaptive-learner-content-template/blob/main/docs/GETTING-STARTED.md). <!-- doc-ref-exempt: make targets of the content template repository, not of this repo -->
- Faites éventuellement relire la leçon par une seconde IA avec le [prompt de relecture](https://github.com/astrapi69/adaptive-learner-content-template/blob/main/docs/ai-review-prompt-template.md) du modèle ; il contrôle le contenu et la formulation, pas seulement la structure.

## Utiliser la leçon dans l'application

1. Copiez la réponse entière de l'IA. Le texte avant et après le bloc de code ne gêne pas.
2. Dans l'application, ouvrez **Importer** (`/import`), cliquez sur **Importer une leçon**, puis sur **Coller depuis le presse-papiers**. Si le navigateur ne le permet pas, touchez le champ, collez-y le texte et cliquez sur **Vérifier**. Vous pouvez aussi choisir un fichier `.json` ou `.txt` enregistré.
3. L'application vérifie le texte par rapport au format de leçon avant d'enregistrer quoi que ce soit. S'il convient, un aperçu affiche le titre, la langue et le nombre d'exercices ; cliquez sur **Importer**. **Ouvrir la leçon** la lance ensuite. Elle se trouve aussi sur la même page sous **Mes leçons**, prête à être jouée et modifiée dans le créateur de leçons.

Si le texte ne correspond pas au format, l'application affiche **Importation impossible** avec une description technique du premier problème trouvé, par exemple un champ manquant ou un exercice qui désigne une carte absente de la leçon. S'il manque la fin de la réponse, elle dit que la réponse est incomplète. Cliquez sur **Copier le message pour l'IA**, collez le message dans le chat et mettez la réponse corrigée dans le même champ. Si vous avez déjà importé une leçon avec ce titre, l'application demande si vous voulez **Écraser** ou **Importer comme copie**.

Si la réponse contient plusieurs leçons, l'application les importe ensemble en un seul set. Sous **Mes leçons**, vous pouvez réunir plusieurs de vos leçons en un set, voir [Mes leçons](../user-guide/my-lessons.md). Pour proposer des leçons à d'autres sous forme de set à télécharger, placez-les dans votre propre dépôt de contenu, voir [Plusieurs dépôts de contenu](../features/content-repos.md).

## Pages connexes

- [Importer des leçons](importing.md) - de l'IA à l'application, étape par étape, avec un exemple complet
- [Mes leçons](../user-guide/my-lessons.md) - importer, jouer, modifier et réunir vos propres leçons
- [Créer des leçons - vue d'ensemble](overview.md)
- [Créer des contenus de leçon (développeur)](../developer/authoring-content.md) - détails du schéma, ressources, cartes code/formule
- [Plusieurs dépôts de contenu](../features/content-repos.md) - connecter son propre dépôt
