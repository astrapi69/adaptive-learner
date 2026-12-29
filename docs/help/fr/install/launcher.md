# Démarrer le lanceur de bureau

!!! tip "La plupart des utilisateurs n'ont pas besoin du lanceur"
    Adaptive Learner fonctionne directement dans le navigateur, sans
    installation, sans Docker, sans lanceur :
    **[astrapi69.github.io/adaptive-learner](https://astrapi69.github.io/adaptive-learner/)**.
    Le lanceur de bureau n'est utile que si tu veux héberger
    l'application toi-même ou exécuter localement des fonctionnalités
    du backend (mode serveur, synchronisation locale).

Le lanceur de bureau est le moyen le plus simple d'exécuter Adaptive
Learner **avec son propre backend** sur ta propre machine. C'est une
petite fenêtre qui s'occupe de tout le reste pour toi : elle vérifie
que Docker est en cours d'exécution, télécharge au premier démarrage
l'image prête à l'emploi de l'application depuis le registre de GitHub
(environ 110-120 Mo, quelques minutes avec une connexion normale - rien
n'est construit sur ta machine), démarre le conteneur, puis ouvre
l'application dans ton navigateur à l'adresse `http://localhost:8501`.
Depuis la même fenêtre, tu peux aussi arrêter l'application, changer le
port, mettre à jour ou tout désinstaller.

## Les trois façons d'installer

| Façon | Pour qui | Ce qui se passe |
|-------|----------|-----------------|
| **Lanceur (standard)** | Tout le monde | Télécharge l'image publiée depuis `ghcr.io/astrapi69/adaptive-learner` et l'exécute. Cette page. |
| **Sans registre (archive)** | Machines sans accès au registre | Prévu pour une version future : une archive d'image par architecture à côté du lanceur sur la page de la version, chargée DANS la référence épinglée au lieu d'être téléchargée. Pas encore livré - aucune page de version ne contient cette archive pour l'instant. |
| **Depuis le code source (développeurs)** | Ceux qui construisent eux-mêmes | Cloner le dépôt, puis `install.sh` ou la pile Compose. Construit localement ; inchangé par cette version. |

Le **programme téléchargé n'a volontairement pas d'icône dans la zone de
notification** : fermer la fenêtre y quitte toujours le lanceur.
L'application elle-même continue de tourner dans Docker et est
immédiatement de retour au prochain démarrage. Seule une installation
depuis le code source peut ajouter l'icône ; fermer la fenêtre la réduit
alors dans la zone de notification au lieu de quitter.

Le port est **8501** par défaut et peut être changé dans la fenêtre du
lanceur. S'il est occupé, le lanceur affiche « Le port 8501 est occupé. »
et ne démarre pas l'application : saisis un autre port (1024 ou plus),
clique sur **Appliquer le port** et réessaie. Si tu
utilises le mode de stockage dans le navigateur, changer le port change
aussi l'endroit où se trouvent tes données - lis
[Changer le port](changing-the-port.md) avant de le faire.

## Qui peut accéder à l'application

Par défaut, l'application n'est accessible **que depuis cet ordinateur**
(`127.0.0.1`). C'est voulu : elle n'a pas d'authentification et elle
contient vos clés de fournisseurs d'IA. Visible sur le réseau, n'importe
quel appareil du même réseau - un LAN d'entreprise, le wifi d'un hôtel
ou d'une conférence - pourrait tout simplement l'ouvrir et l'utiliser.

Le lanceur téléchargé démarre toujours l'application ainsi et n'a aucun
réglage pour le changer. Y accéder depuis un autre appareil, par exemple
votre téléphone sur votre propre wifi, exige une installation depuis le
code source (`install.sh` ou Docker Compose) et reste un choix délibéré :
définissez `ADAPTIVE_LEARNER_BIND_ADDRESS=0.0.0.0` dans son fichier
`.env`. Ne le faites que sur un réseau de confiance, et gardez à
l'esprit que toute personne s'y trouvant aura alors le même accès que
vous.

## Prérequis : Docker - le lanceur le vérifie lui-même

Le lanceur nécessite un Docker en cours d'exécution, car l'application
elle-même fonctionne dans un conteneur. Tu n'as **rien** à
vérifier manuellement : au démarrage, le lanceur contrôle lui-même si
Docker est installé et en cours d'exécution, trouve aussi un Docker
qui tourne sous un contexte Docker différent (comme Docker Desktop
pour Linux ou Docker rootless), et affiche un message clair avec une
solution lorsque quelque chose manque. Si Docker n'est pas encore
installé du tout : [Installer Docker Desktop](docker-desktop.md).

Les messages du lanceur et ce qu'ils signifient :

| Message | Signification | Solution |
|---------|---------------|----------|
| "Docker n'est pas installé (docker absent du PATH)." | La commande `docker` est introuvable. | [Installer Docker Desktop](docker-desktop.md). Le lanceur affiche directement le lien d'installation. |
| "Docker est installé mais n'est pas démarré." ou "Docker n'est pas en cours d'exécution. Contexte vérifié '...' (...) : ..." | Le service Docker ne tourne pas en ce moment ; la forme détaillée nomme le contexte sondé, le socket et l'erreur d'origine de Docker. | Clique sur le bouton **"Démarrer Docker"** dans le lanceur (Linux) ou ouvre Docker Desktop (macOS/Windows), puis **"Vérifier à nouveau"**. |
| "Docker fonctionne, mais votre utilisateur n'a pas la permission ..." | Ton utilisateur n'est pas dans le groupe `docker` (Linux). | Le lanceur affiche la commande exacte ; déconnecte-toi puis reconnecte-toi ensuite. |
| "Docker ne répond pas." | Docker est très probablement encore en train de démarrer (typique juste après l'ouverture de Docker Desktop). | Attends un instant, puis **"Vérifier à nouveau"**. |
| "Docker fonctionne via le contexte '...' - le contexte actif était injoignable, le lanceur s'est connecté automatiquement." | Purement informatif : Docker tournait sous un autre contexte, le lanceur l'a trouvé et l'utilise. | Rien à faire. |
| "Docker Desktop est installé mais absent du PATH." | L'application Docker Desktop est présente, mais son outil en ligne de commande n'est pas (encore) accessible. | Démarre Docker Desktop via le bouton du lanceur et attends un instant. |

La détection de contexte avec messages détaillés est incluse à partir
de la version du lanceur qui suit docker-app-launcher#26 ; les versions
plus anciennes affichent les messages plus courts de la même table.

## Téléchargement

Les trois lanceurs sont fournis à chaque version sur
[github.com/astrapi69/adaptive-learner/releases](https://github.com/astrapi69/adaptive-learner/releases) :

| Plateforme | Fichier | Somme de contrôle |
|------------|---------|-------------------|
| Linux | `adaptive-learner-launcher` | `adaptive-learner-launcher.sha256` |
| macOS | `adaptive-learner-launcher-macos.zip` | `adaptive-learner-launcher-macos.zip.sha256` |
| Windows | `adaptive-learner-launcher.exe` | `adaptive-learner-launcher.exe.sha256` |

### Ce qui est vérifié, et ce qui ne l'est pas

Chacun de ces programmes est démarré une fois lors de sa construction,
précisément sur le système d'exploitation auquel il est destiné. Il est
donc établi qu'il démarre : sous Linux, sous Windows et sous macOS sur
Apple Silicon. L'image de l'application est vérifiée à chaque version :
un téléchargement anonyme (sans connexion) et un démarrage réel avec
contrôle de santé, séparément pour les deux types de processeur
(Intel/AMD et ARM), sur des machines de ce type. Ce qui n'est pas encore
mesuré, c'est le téléchargement depuis le registre sur de très anciens
moteurs Docker (ère 20.10) ; la chaîne du moteur elle-même est prouvée
sur un tel moteur contre un autre registre, et la mesure contre le
registre GitHub est suivie upstream.

Ce qui n'est pas établi, c'est la réaction de ton système
d'exploitation face à un fichier **téléchargé** : les programmes ne
portent pas de signature payante, macOS avertit donc à la première
ouverture (« développeur non identifié ») et Windows affiche l'avis
SmartScreen. C'est un avertissement, pas un défaut ; la confirmation
unique est décrite plus bas sous [macOS](#macos) et
[Windows](#windows). Vérifie d'abord la somme de contrôle : c'est une
preuve plus fiable que n'importe quelle boîte de dialogue.

## Linux

1. Vérifie la somme de contrôle (les deux fichiers dans le même
   dossier) :

    ```bash
    sha256sum -c adaptive-learner-launcher.sha256
    ```

2. Attribue le droit d'exécution. Le téléchargement par le navigateur
   le retire toujours au binaire, cette étape est donc **toujours**
   nécessaire :

    ```bash
    chmod +x adaptive-learner-launcher
    ```

3. Démarre-le, le plus simple depuis le terminal :

    ```bash
    ./adaptive-learner-launcher
    ```

    Le double-clic dans le gestionnaire de fichiers peut aussi
    fonctionner, selon ton environnement ; GNOME/Nautilus requiert
    "Autoriser l'exécution du fichier comme un programme" sous
    Propriétés > Permissions. Le démarrage depuis le terminal a
    l'avantage de te montrer directement les messages d'erreur.

Pièges connus :

- **"Permission denied"** : l'étape 2 a été oubliée (`chmod +x`).
- **Erreur GLIBC au démarrage** : le binaire est construit sur Ubuntu
  22.04 et nécessite glibc 2.35 ou plus récent (Ubuntu 22.04+, Debian
  12+, Fedora 36+). Sur les distributions plus anciennes, exécute
  plutôt l'application via `install.sh` ou directement avec Docker
  Compose.
- **Application inaccessible dans le navigateur** : si le navigateur ne
  s'ouvre pas automatiquement, ouvre `http://localhost:8501` manuellement
  (ou le port affiché dans la fenêtre du lanceur). Par défaut,
  l'application n'écoute que sur `127.0.0.1` et n'est donc accessible
  que depuis cet ordinateur ; d'autres appareils ne l'atteignent qu'avec
  une installation depuis le code source où tu as activé l'accès réseau -
  voir « Qui peut accéder à
  l'application » plus haut.

## macOS

1. Vérifie la somme de contrôle et décompresse le ZIP :

    ```bash
    shasum -a 256 -c adaptive-learner-launcher-macos.zip.sha256
    unzip adaptive-learner-launcher-macos.zip
    ```

2. À la première ouverture, **macOS bloque le programme**. Selon la
   version de macOS, la boîte de dialogue ne propose que « Placer dans
   la corbeille » et « Terminé », sans bouton pour ouvrir. Ce n'est ni
   une erreur ni un défaut du programme : Adaptive Learner **n'est pas
   certifié par Apple**, ce qui exige un compte développeur payant.

   Comment l'ouvrir malgré tout :

    1. Ferme la boîte de dialogue avec **Terminé** (pas la corbeille).
    2. Ouvre **Réglages Système > Confidentialité et sécurité** et
       descends tout en bas.
    3. L'avertissement indiquant que le programme a été bloqué s'y
       trouve, avec le bouton **Ouvrir quand même**. Clique dessus et
       confirme dans la boîte suivante.

   Les démarrages suivants se font sans question.

   Ici, la somme de contrôle de l'étape 1 est ta véritable sécurité :
   le système ne peut pas te confirmer l'origine du fichier ; une somme
   identique, si.


> **Note pour les utilisateurs techniques.**
> `xattr -d com.apple.quarantine <fichier>` lève aussi le blocage en
> ligne de commande. Ce n'est volontairement PAS la voie décrite plus
> haut : apprendre aux gens à écarter un avertissement de logiciel
> malveillant avec une commande de terminal, c'est exactement ce qu'un
> attaquant demande à sa victime. Ne l'utilise que si tu comprends ce
> qu'elle fait et si tu as vérifié la somme de contrôle.

## Windows

1. Vérifie la somme de contrôle (PowerShell, les deux fichiers dans le
   même dossier) :

    ```powershell
    Get-FileHash .\adaptive-learner-launcher.exe -Algorithm SHA256
    Get-Content .\adaptive-learner-launcher.exe.sha256
    ```

    Les deux valeurs de hachage doivent correspondre.

2. Double-clique sur `adaptive-learner-launcher.exe`. Au premier
   démarrage, SmartScreen avertit ("Windows a protégé votre
   ordinateur") : clique sur **Informations complémentaires**, puis
   **Exécuter quand même**.

## Nettoyage

Quand le lanceur trouve des conteneurs ou des images qui restent d'une
ancienne installation, il propose **Clean up now**. Cela libère de
l'espace disque. Ta progression est conservée : l'application installée
par le lanceur la garde dans un volume Docker que le nettoyage ne
supprime pas.

!!! warning "Linux : lanceur 2.20.0 et antérieurs, avec une installation depuis le code source"
    Ces lanceurs proposaient aussi, comme restes, les dossiers d'une
    installation depuis le code source. **Clean up now** supprimait
    alors `~/.local/share/adaptive_learner` (la base de données),
    `~/.config/adaptive_learner` (les clés IA) et `~/adaptive_learner`.
    Si tu exécutes aussi l'application depuis le code source, utilise un
    lanceur plus récent avant de nettoyer.

## Si quelque chose se passe mal

- Le lanceur affiche lui-même une boîte de dialogue lorsque Docker
  n'est pas en cours d'exécution et propose de démarrer Docker Desktop.
- Le premier démarrage télécharge l'image de l'application ; la liste
  d'étapes dans la fenêtre du lanceur montre la progression, et chaque
  mégaoctet téléchargé est visible - jamais de longue attente
  silencieuse. Les démarrages suivants sont rapides et fonctionnent hors
  ligne.
- `--doctor` en ligne de commande affiche un rapport unique sur l'état de
  préparation : configuration, Docker, outils, port et état - toutes les
  conditions en un seul passage.
- Pendant que l'application tourne, tu peux toujours l'atteindre à
  `http://localhost:8501` (ou ton port modifié) ; le bouton "Ouvrir
  dans le navigateur" du lanceur fait la même chose.
