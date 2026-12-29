# Installer Docker Desktop

Adaptive Learner fonctionne dans un conteneur Docker sur ta propre
machine. Le lanceur de bureau le démarre et l'arrête à ta place, mais il
faut d'abord que **Docker** soit installé et en cours d'exécution. Ce
guide t'accompagne dans l'installation de Docker Desktop.

## Ce dont tu as besoin

- Environ 800 Mo de téléchargement pour Docker Desktop lui-même.
- Environ 110-120 Mo de téléchargement plus à peu près 500 Mo de disque
  pour l'image d'Adaptive Learner au premier démarrage (cela n'arrive
  qu'une fois ; les démarrages suivants sont rapides et fonctionnent
  hors ligne).

## Installer

1. Ouvre la page officielle de téléchargement de Docker Desktop :
   [docs.docker.com/desktop](https://docs.docker.com/desktop/).
2. Télécharge le programme d'installation pour ton système
   d'exploitation (Windows, macOS ou Linux).
3. Lance le programme d'installation et suis les indications. Accepte
   les valeurs par défaut, sauf si tu as une raison de les modifier.
4. Démarre Docker Desktop et attends que son icône de baleine affiche
   "Docker Desktop is running".

## Démarrer le lanceur

Une fois Docker Desktop en cours d'exécution, redémarre le lanceur
d'Adaptive Learner. Il vérifie d'abord Docker, puis télécharge et
démarre l'application, et propose enfin un bouton "Ouvrir dans le
navigateur". Rien n'est construit sur ta machine - le lanceur récupère
une image prête à l'emploi et vérifiée.

Si Docker n'est pas encore en cours d'exécution quand tu démarres le
lanceur, celui-ci affiche un message avec un bouton "Démarrer Docker"
pour que tu puisses le lancer sans quitter le lanceur.

Par défaut, l'application en cours d'exécution n'est accessible que
depuis cet ordinateur (`127.0.0.1`). Elle n'a pas de connexion ;
le lanceur ne la rend donc pas accessible à d'autres appareils - voir
[Démarrer le lanceur de bureau](launcher.md) pour savoir comment et
quand le faire.

## Docker est-il sûr à installer ?

Oui. Docker Desktop est développé par Docker, Inc., une entreprise
bien connue, et est utilisé par des millions de développeuses et
développeurs dans le monde. C'est la façon standard d'exécuter des
applications conteneurisées sur un ordinateur personnel.

Adaptive Learner utilise Docker uniquement pour exécuter ses propres
conteneurs sur ta machine. Tes données d'apprentissage restent
locales ; l'installation de Docker n'envoie aucune de tes données à
Docker, Inc. Tu peux désinstaller Docker Desktop à tout moment depuis
ton système d'exploitation, comme n'importe quelle autre application.

## Dépannage

- **Le lanceur indique que Docker n'est pas en cours d'exécution.**
  Démarre Docker Desktop, attends l'état "running", puis clique sur
  "Vérifier à nouveau".
- **Le port est déjà utilisé.** Le lanceur affiche « Le port 8501 est
  occupé. » et ne démarre pas l'application. Saisis un autre port (1024
  ou plus), clique sur **Appliquer le port** et réessaie.
- **Autre chose s'est mal passé.** Redémarre le lanceur avec le flag
  `--debug` (sous Windows `adaptive-learner-launcher.exe --debug`). Il
  écrit le fichier `launcher-debug.log` dans le dossier
  `.adaptive-learner` de ton répertoire personnel ; joins ce fichier à
  ton signalement :

  ```bash
  ./adaptive-learner-launcher --debug
  ```
