# Intégration

L'entrée en matière est volontairement
courte : le **démarrage rapide** ne demande que deux champs.

1. **Nom** - comment l'application doit s'adresser à toi.
2. **Sujet** - ce que tu veux apprendre. « Grammaire espagnole »,
   « Bases du machine learning », « Improvisation solo à la
   guitare ». Sois concret ; c'est l'ancre de ton projet.

Tout le reste (objectif, échéance, minutes par jour, langue) prend
des **valeurs par défaut** sensées. Tu peux définir l'objectif,
l'échéance et les minutes juste après le démarrage rapide avec
« Configurer le profil ».

## Démarrer directement ou configurer le profil

Après l'envoi, l'application te propose deux voies :

- **Démarrer directement** - tu arrives immédiatement sur le
  tableau de bord et peux démarrer une leçon ou une session.
- **Configurer le profil** - ouvre l'**assistant d'intégration** :
  une question par écran (objectif → échéance → minutes par jour →
  problème actuel → test de style d'apprentissage optionnel), plus
  une barre de progression et « Retour ». Tu peux appuyer sur
  « Suivant » à chaque écran, même quand un champ est vide. Les
  réponses sont enregistrées dans les deux modes de stockage.

Le **test de style d'apprentissage est facultatif**. Tu le trouves à la
fin de l'assistant, dans l'onglet **Activité** du tableau de bord et
sous **Paramètres > Apprentissage > Profil d'apprentissage**. Pour en
savoir plus : [Test de style d'apprentissage](assessment.md).

## Évaluation reprenable

Si tu interromps le test de style d'apprentissage en cours de
route, l'application retient l'état intermédiaire (question
actuelle, réponses déjà données, heure de début) par projet, de
sorte que tu **reprends là où tu t'es arrêté**. Le tableau de bord
et les paramètres te proposent de **continuer** ou de **créer** ton
profil d'apprentissage ; tu le **refais** dans les paramètres. Dès que le profil est
calculé, l'état intermédiaire est abandonné.

## Optionnel : problème actuel

À l'étape « problème actuel », tu peux apporter d'emblée une
question ouverte dans le projet. Si tu la renseignes, la première
session IA démarre avec cet obstacle concret au lieu d'une invite
ouverte « sur quoi veux-tu travailler ? ».

## Matières

Pendant que tu saisis ton sujet, le démarrage rapide peut te proposer des
**matières** correspondantes. Touche-en une pour l'attribuer à ton projet.
Une matière de langue débloque l'exercice de prononciation.

## Modifier plus tard

Tu peux changer la langue à tout moment sous **Paramètres > Général >
Langue**. Le sujet, l'objectif, l'échéance et les minutes par jour ne
peuvent plus être modifiés après l'intégration ; suis donc l'assistant
juste après le démarrage rapide si tu veux les définir.

## Ce qui n'est pas enregistré

- **Pas d'e-mail**, pas de mot de passe, pas de compte.
- **Pas d'analytics**, pas de traceurs tiers.
- **Aucune télémétrie** ne quitte ton appareil en mode local.

Ton fournisseur d'IA voit tes messages (c'est bien le but de la
requête IA). Adaptive Learner lui-même n'enregistre que ce que tu
tapes - localement ou dans le backend FastAPI, selon le
[mode de stockage](settings.md) configuré.
