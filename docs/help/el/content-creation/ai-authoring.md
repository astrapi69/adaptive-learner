# Δημιουργία μαθημάτων με AI

Ένα AI συνομιλίας μπορεί να γράψει ένα μάθημα για εσένα, αλλά μόνο αν γνωρίζει τη μορφή του μαθήματος. Τα περισσότερα AI συνομιλίας διαβάζουν μόνο δημόσιες διευθύνσεις ιστού, οπότε μια διαδρομή αρχείου μέσα σε αυτό το αποθετήριο δεν τα βοηθά. Αυτή η σελίδα απαριθμεί τις δημόσιες διευθύνσεις που πρέπει να δώσεις, ένα prompt που μπορείς να αντιγράψεις και πώς να ελέγξεις το αποτέλεσμα πριν το χρησιμοποιήσεις.

---

## Ποιους δημόσιους συνδέσμους να δώσεις στο AI

Επικόλλησε αυτές τις διευθύνσεις στη συνομιλία:

- **Οδηγός μορφής** (περίληψη του αρχείου μαθήματος πεδίο προς πεδίο): <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/docs/LESSON-FORMAT.md>
- **JSON Schema** (ο μηχανικά αναγνώσιμος ορισμός, τελική αυθεντία για ονόματα πεδίων και τύπους): <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/schema/lesson.schema.json>
- **Μάθημα-παράδειγμα** (ένα μικρό, έγκυρο μάθημα για να αντιγράψεις τη μορφή): <https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/sets/en/es-a1/lessons/01-example.json>

Αν το AI δεν μπορεί να ανοίξει συνδέσμους, επικόλλησε αντί γι' αυτό το περιεχόμενο των τριών αρχείων στη συνομιλία.

## Prompt δημιουργίας

Αντίγραψε το prompt, αντικατέστησε τις λέξεις μέσα σε αγκύλες και στείλ' το:

```text
Γράφεις ένα μάθημα για την εφαρμογή μάθησης Adaptive Learner.
Πρώτα διάβασε αυτά τα τρία δημόσια αρχεία και ακολούθησέ τα ακριβώς:
1. Οδηγός μορφής: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/docs/LESSON-FORMAT.md
2. JSON Schema: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/schema/lesson.schema.json
3. Μάθημα-παράδειγμα: https://raw.githubusercontent.com/astrapi69/adaptive-learner-content-template/main/sets/en/es-a1/lessons/01-example.json

Εργασία: γράψε ένα μάθημα με θέμα [ΘΕΜΑ] για εκπαιδευόμενους που μιλούν [ΓΛΩΣΣΑ ΤΩΝ ΕΞΗΓΗΣΕΩΝ]. Επίπεδο: [ΕΠΙΠΕΔΟ]. Τομέας: [language ή το γνωστικό πεδίο]. Σε μάθημα γλώσσας, η γλώσσα που μαθαίνεται είναι [ΓΛΩΣΣΑ-ΣΤΟΧΟΣ].

Κανόνες:
- Απάντησε μόνο με ένα αρχείο JSON, σε ένα μόνο μπλοκ κώδικα, χωρίς κείμενο γύρω του.
- Το αρχείο πρέπει να είναι έγκυρο σύμφωνα με το JSON Schema. Μη χρησιμοποιήσεις κλειδί που δεν ορίζει το σχήμα.
- Τα υποχρεωτικά πεδία πρώτου επιπέδου είναι `id`, `title` και `steps`. Πρόσθεσε `description`, `domain`, `source_language`, `target_language`, `estimated_minutes` και `cards` όπως περιγράφει ο οδηγός μορφής.
- Όλα τα id είναι σύντομα slugs kebab-case, μοναδικά μέσα στο είδος τους. Το `id` του μαθήματος ταυτίζεται με το όνομα αρχείου χωρίς `.json`.
- Τουλάχιστον ένα βήμα θεωρίας με `body` σε Markdown και τουλάχιστον πέντε ασκήσεις από τουλάχιστον δύο διαφορετικούς τύπους.
- Κάθε καταχώριση `card_ids` ονομάζει κάρτα που υπάρχει στο `cards`.
- Το `free_text` έχει τουλάχιστον δύο αποδεκτές απαντήσεις, το `matching` τουλάχιστον τρία ζεύγη, το `multiple_choice` τουλάχιστον δύο επιλογές με ακριβώς μία σωστή.
- Μην προσθέσεις πεδία `stable_id`.
- Γράψε πραγματικούς χαρακτήρες (ä, é, ñ, ß), ποτέ υποκατάστατα ASCII.
- Σε μάθημα γλώσσας, η γλώσσα που μαθαίνεται και η γλώσσα των εξηγήσεων πρέπει να διαφέρουν.
- Δήλωσε μόνο γεγονότα για τα οποία είσαι βέβαιος. Αν δεν είσαι βέβαιος, παράλειψε το στοιχείο.
```

## Έλεγχος του αποτελέσματος πριν τη χρήση

- Διάβασε το μάθημα ο ίδιος. Ένα AI μπορεί να επινοήσει γεγονότα ή να δεχτεί μόνο μία από πολλές σωστές απαντήσεις· για το περιεχόμενο ευθύνεσαι εσύ.
- Αντίγραψε το [πρότυπο περιεχομένου](https://github.com/astrapi69/adaptive-learner-content-template), βάλε το αρχείο σε ένα set και τρέξε `make validate` (δομή και σχήμα) και `make lint` (οι κανόνες της μηχανής και τα ελάχιστα ποιότητας). Και τα δύο περιγράφονται στον [οδηγό έναρξής του](https://github.com/astrapi69/adaptive-learner-content-template/blob/main/docs/GETTING-STARTED.md). <!-- doc-ref-exempt: make targets of the content template repository, not of this repo -->
- Προαιρετικά, άφησε ένα δεύτερο AI να ελέγξει το μάθημα με το [prompt ελέγχου](https://github.com/astrapi69/adaptive-learner-content-template/blob/main/docs/ai-review-prompt-template.md) του προτύπου· ελέγχει περιεχόμενο και διατύπωση, όχι μόνο τη δομή.
- Για να χρησιμοποιήσεις το μάθημα στην εφαρμογή, βάλε το στο δικό σου αποθετήριο περιεχομένου, βλ. [Πολλαπλά Content-Repositories](../features/content-repos.md).

## Σχετικές σελίδες

- [Δημιουργία μαθημάτων - επισκόπηση](overview.md)
- [Δημιουργία περιεχομένου μαθημάτων (προγραμματιστές)](../developer/authoring-content.md) - λεπτομέρειες σχήματος, assets, κάρτες κώδικα/τύπων
- [Πολλαπλά Content-Repositories](../features/content-repos.md) - σύνδεση δικού σου repo
