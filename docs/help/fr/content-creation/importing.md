# Importer des leçons

Tu n'as pas besoin de construire tes leçons carte par carte. Sous **Contenu > Importer**, tu fais entrer des leçons toutes prêtes dans l'application : écrites par une IA de chat, reçues de quelqu'un d'autre ou tirées d'une liste de vocabulaire. Cette page montre chaque voie avec un exemple que tu peux essayer tout de suite.

---

## Quelle voie choisir ?

| Tu as | Utilise | Clé IA nécessaire ? |
|---|---|---|
| Une leçon d'une IA de chat (ChatGPT, Claude, Gemini ...) | [Importer une leçon](#ai-lesson) | Non |
| Une liste de vocabulaire, même venue d'une IA de chat | [Importer un tableau](#ai-table) | Non |
| Une leçon ou un ensemble reçu de quelqu'un | [Importer une leçon](#received-lesson) | Non |
| Un paquet Anki (`.apkg`) | [Importer un paquet Anki](overview.md#import-anki) | Non |
| Une conversation avec une IA de chat | [Analyse rapide](#conversation) | Oui |
| Un texte plus long, par exemple un chapitre de livre | [Leçon de connaissances à partir d'un texte](overview.md#book-mode) | Oui |
| Un code d'invitation de ton coach | **Utiliser un code d'invitation** sur la même page | Non |

« Clé IA » désigne une clé enregistrée dans l'application. Pour les trois premières voies, tu utilises l'IA de chat sur son propre site web ou dans sa propre application, et l'import lui-même se fait sans IA.

**Tu hésites ?** Pour du vocabulaire, prends le tableau : il est court, facile à vérifier, et l'application construit les exercices. Prends la leçon complète quand tu veux des explications et des exercices de ton choix.

---

## Exemple 1 : une leçon d'une IA de chat {#ai-lesson}

### Étape 1 : demander à l'IA

Copie ce prompt dans le chat et remplace les mots entre crochets. Colle ensuite en dessous la leçon d'exemple, pour que l'IA voie le format :

```text
Écris une leçon pour l'application d'apprentissage Adaptive Learner.
Sujet : [COMMANDER DANS UN CAFÉ]
Je parle : [FRANÇAIS]. J'apprends : [ESPAGNOL]. Niveau : [A1].

Utilise exactement le format de la leçon d'exemple ci-dessous : les mêmes noms de champs, aucun autre.
- 8 cartes, une étape de théorie et au moins cinq exercices de types différents.
- Chaque entrée de card_ids désigne une carte qui existe sous cards.
- Un exercice matching a au moins trois paires, un exercice free_text au moins deux réponses acceptées.
- Écris les explications dans la langue que je parle.
- Réponds avec le JSON complet dans un seul bloc de code.

Leçon d'exemple :
```

La leçon d'exemple. Tu peux aussi l'importer telle quelle, pour essayer les étapes :

```json
{
  "id": "au-cafe",
  "title": "Au café",
  "description": "Commander une boisson et demander l'addition en espagnol.",
  "domain": "language",
  "source_language": "fr",
  "target_language": "es",
  "estimated_minutes": 8,
  "cards": [
    { "id": "cafe", "front": "el café", "back": "le café" },
    { "id": "agua", "front": "el agua", "back": "l'eau" },
    { "id": "cuenta", "front": "la cuenta", "back": "l'addition" },
    { "id": "quisiera", "front": "quisiera", "back": "je voudrais" }
  ],
  "steps": [
    {
      "id": "intro",
      "type": "theory",
      "title": "Commander poliment",
      "body": "**Quisiera** signifie *je voudrais* et est plus poli que *quiero* (je veux).\n\n- Quisiera un café. = Je voudrais un café.\n- La cuenta, por favor. = L'addition, s'il vous plaît."
    },
    {
      "id": "ex-match",
      "type": "exercise",
      "title": "Associer les mots",
      "exercise": {
        "id": "ex-match",
        "type": "matching",
        "prompt": "Associe chaque mot espagnol à sa signification.",
        "card_ids": ["cafe", "agua", "cuenta"],
        "pairs": [
          { "left": "el café", "right": "le café" },
          { "left": "el agua", "right": "l'eau" },
          { "left": "la cuenta", "right": "l'addition" }
        ]
      }
    },
    {
      "id": "ex-cloze",
      "type": "exercise",
      "title": "Compléter la phrase",
      "exercise": {
        "id": "ex-cloze",
        "type": "cloze",
        "cloze_mode": "type",
        "prompt": "Demande l'addition.",
        "sentence": "La ___, por favor.",
        "blanks": [{ "accept": ["cuenta"] }],
        "card_ids": ["cuenta"]
      }
    },
    {
      "id": "ex-free",
      "type": "exercise",
      "title": "Traduire",
      "exercise": {
        "id": "ex-free",
        "type": "free_text",
        "prompt": "Traduis : Je voudrais un café.",
        "accept": ["Quisiera un café.", "Quisiera un café"],
        "card_ids": ["quisiera", "cafe"]
      }
    },
    {
      "id": "ex-choice",
      "type": "exercise",
      "title": "Choisir",
      "exercise": {
        "id": "ex-choice",
        "type": "multiple_choice",
        "prompt": "Quel mot signifie \"l'eau\" ?",
        "options": [
          { "text": "el agua", "correct": true },
          { "text": "el café" },
          { "text": "la cuenta" }
        ],
        "card_ids": ["agua"]
      }
    },
    {
      "id": "ex-tiles",
      "type": "exercise",
      "title": "Construire la phrase",
      "exercise": {
        "id": "ex-tiles",
        "type": "word_tiles",
        "prompt": "Construis la phrase : Je voudrais l'addition.",
        "tiles": ["Quisiera", "la", "cuenta"],
        "card_ids": ["quisiera", "cuenta"]
      }
    }
  ]
}
```

Tu trouves un prompt plus détaillé, avec des liens vers la description complète du format, sous [Créer des leçons avec une IA](ai-authoring.md).

### Étape 2 : copier la réponse

Copie toute la réponse de l'IA. Le texte avant et après le bloc de code ne gêne pas.

### Étape 3 : importer

1. Ouvre **Contenu > Importer** et clique sur **Importer une leçon**.
2. Clique sur **Coller depuis le presse-papiers** ; l'application vérifie aussitôt le texte. Si le navigateur n'autorise pas la lecture du presse-papiers, touche le champ, colle le texte à cet endroit et clique sur **Vérifier**. Tu peux aussi choisir un fichier `.json` ou `.txt` enregistré.
3. L'application vérifie le texte avant d'enregistrer quoi que ce soit. Pour l'exemple, elle affiche : `Au café · ES · Leçons : 1 · Exercices : 5`.
4. Clique sur **Importer**. **Ouvrir la leçon** lance la leçon. La leçon se trouve maintenant sous **Mes leçons**, sur la même page. **Jouer** la lance, **Modifier** l'ouvre dans le créateur de leçons.

Lis la leçon une fois avant de t'en servir pour apprendre. Une IA peut faire des erreurs, et l'application ne vérifie que le format, pas l'exactitude du contenu.

### Quand l'application affiche « Importation impossible »

Le message nomme le premier problème, en anglais. Clique sur **Copier le message pour l'IA**, colle-le dans le même chat et remets la réponse corrigée dans le champ de l'application.

| Le message dit | Ce que tu fais |
|---|---|
| La réponse est incomplète. | La réponse s'est interrompue. Demande à l'IA la leçon complète, ou une leçon plus courte. |
| Cela ressemble à un tableau, pas à une leçon terminée. | Tu as collé un tableau. Clique sur **Continuer dans Importer un tableau**. |
| C'est du texte suivi, pas une leçon terminée. | Tu as collé du texte suivi. Avec **Continuer dans Créer une leçon**, l'IA de l'application en fait une leçon ; il te faut pour cela une clé IA. Ou demande le JSON à l'IA du chat. |
| `invalid JSON: ...` | Le texte ne respecte pas le format à un endroit, par exemple il manque une virgule. Donne le message à l'IA. |
| `exercise references unknown card 'cuentas'` | Un exercice nomme une carte qui ne figure pas sous `cards`. Donne le message à l'IA. |
| Un autre nom de champ ou un chemin, par exemple `/steps/1/exercise/...` | À cet endroit, un champ manque ou est faux. `/steps/1` est la deuxième étape ; on compte à partir de 0. Donne le message à l'IA. |

Si tu importes une leçon corrigée sous le même titre, l'application demande : **Écraser** remplace la première version, **Importer comme copie** garde les deux. La copie commence sans progression.

---

## Exemple 2 : une liste de vocabulaire d'une IA de chat {#ai-table}

C'est la voie la plus rapide, et elle ne demande aucun fichier : le tableau se colle directement.

### Étape 1 : demander à l'IA

```text
Donne-moi 12 mots espagnols sur le thème du café, niveau A1, sous forme de tableau à copier.
- Première ligne : Recto;Verso;Phrase d'exemple
- Un mot par ligne, colonnes séparées par des points-virgules, aucun autre format de tableau.
- Recto : le mot espagnol avec son article. Verso : la signification en français.
- La phrase d'exemple contient exactement le mot de la première colonne.
- Pas de point-virgule dans les textes, pas de numéros, pas de lignes vides.
```

La réponse ressemble alors à ceci. Tu peux copier ces lignes pour essayer :

```text
Recto;Verso;Phrase d'exemple
el café;le café;Quisiera un café.
el agua;l'eau;El agua está fría.
la cuenta;l'addition;La cuenta, por favor.
la mesa;la table;La mesa está libre.
la leche;le lait;La leche es para el café.
```

### Étape 2 : coller

1. Ouvre **Contenu > Importer** et clique sur **Importer un tableau**.
2. Colle les lignes sous **Colle le tableau**, sans les accents graves du bloc de code.
3. Sous **Que contiennent les colonnes ?**, l'application attribue elle-même les colonnes, parce que la première ligne les nomme. Vérifie. Tu peux modifier chaque attribution.
4. En dessous, elle indique ce que cela donnera, ici `Cartes : 5 · Leçons : 1`.
5. Saisis un **Titre de la leçon**, choisis **Langue apprise**, **Ta langue** et **Niveau**, puis clique sur **Importer**.

L'application construit les exercices à partir des cartes. Les phrases d'exemple deviennent des textes à trous et des exercices d'ordre des mots.

### Quand ça ne va pas

- **Tout le texte est dans une seule colonne.** L'IA a écrit son tableau avec des barres verticales (`| café | le café |`). L'application ne lit pas ce format. Demande-lui : « Le même tableau encore une fois, séparé par des points-virgules. »
- **« Une leçon a besoin d'au moins 4 cartes. »** Demande plus de mots ou vérifie les colonnes.
- **« Lignes ignorées »** - dans ces lignes, le recto ou le verso manque.

Les tableaux d'Excel, de LibreOffice et de Google Sheets fonctionnent de la même façon : sélectionner les cellules, copier, coller. Ce que l'application fait des images, des mots répétés et des longues listes est décrit sous [Importer un tableau](overview.md#import-table).

---

## Exemple 3 : une leçon que tu as reçue {#received-lesson}

Un autre apprenant transmet une leçon avec **Exporter**, **Exporter comme ensemble** ou **Envoyer** (voir [Mes leçons](../user-guide/my-lessons.md)). Tu reçois un fichier `.json`, `.zip` ou `.txt`.

1. Enregistre le fichier. Ne décompresse pas un `.zip`.
2. Ouvre **Contenu > Importer**, clique sur **Importer une leçon** et choisis le fichier. Si tu as reçu la leçon sous forme de texte, colle-la.
3. Vérifie l'aperçu et clique sur **Importer**.

Si certaines leçons d'un ensemble ne correspondent pas au format, l'application indique combien elle en a ignoré et importe les autres.

---

## Une conversation avec une IA de chat {#conversation}

Si tu as déjà appris quelque chose dans un chat, l'application peut faire une leçon de cette conversation. Il te faut pour cela une clé IA.

1. Ouvre **Contenu > Importer**. Colle la conversation sous **Analyse rapide** et clique sur **Analyser**, ou envoie un chat exporté sous **Téléverser un fichier** et analyse-le sur la page qui s'ouvre.
2. L'analyse envoie la conversation à ton fournisseur d'IA. Regarde le résultat et clique sur **Enregistrer comme leçon hors ligne**.

Pour en savoir plus, voir [Mes leçons](../user-guide/my-lessons.md).

---

## Pages connexes

- [Créer des leçons avec une IA](ai-authoring.md) - le prompt détaillé et comment vérifier le résultat
- [Créer des leçons - aperçu](overview.md) - le créateur de leçons et l'import de tableau en détail
- [Mes leçons](../user-guide/my-lessons.md) - jouer, modifier, regrouper et exporter
