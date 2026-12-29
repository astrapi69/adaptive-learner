# Architecture de synchronisation

Adaptive Learner est local-first. En mode de stockage Serveur (API
en interne), le backend de l'application de bureau enregistre les
données d'apprentissage ; il ne reste alors que peu de choses dans
le navigateur, par exemple certains réglages et, jusqu'à leur
transfert, des modifications enregistrées hors ligne (voir
[Paramètres](../user-guide/settings.md)). En mode de stockage Local
(Navigateur), appelé Dexie en interne, elles se trouvent dans
l'IndexedDB du navigateur dans lequel l'application s'exécute. La
**synchronisation** doit à l'avenir relier des appareils via le
réseau local ; elle n'est pas encore utilisable (voir la section
SYNC-UI-GATE ci-dessous). La référence complète se trouve dans
[`docs/policies/SYNC-ARCHITECTURE.md`](https://github.com/astrapi69/adaptive-learner/blob/main/docs/policies/SYNC-ARCHITECTURE.md).

---

## Trois rôles d'appareil

L'interface de synchronisation est prévue différemment selon le rôle
de l'appareil :

| Rôle | Mode de stockage | Interface de sync |
|---|---|---|
| Bureau (serveur) | API | générer un QR, statut, « Synchroniser maintenant » |
| Mobile (client) | Dexie | scanner un QR / coller un lien, statut après appairage |
| PWA seule | Dexie | aucune |

---

## SYNC-UI-GATE : principe et état actuel

Le principe est le suivant : n'afficher que ce qui fonctionne. Le
mode LAN (phase 1) n'est encore que partiellement mis en œuvre et
n'est pas encore utilisable ; la zone *Paramètres > Données >
Synchronisation* n'a donc de commande utilisable dans aucun des deux
modes de stockage :

- **Serveur** (API en interne), qui n'existe que dans l'application de
  bureau : des champs pour l'hôte et le port et le bouton « Générer un
  code d’association », tous désactivés, avec l'avis « L’association est
  en préparation : aucun appareil ne peut encore utiliser un code
  d’association. »
- **Local (Navigateur)**, appelé Dexie en interne : aucune commande,
  seulement l'avis « La synchronisation n’est pas encore disponible. »
  La version navigateur utilise toujours ce mode de stockage, y compris
  comme application web installée (PWA) ; dans l'application de bureau,
  on peut également le choisir.

La vue qui utilise un lien d'appairage sur un autre appareil (coller le
lien, scanner le QR code) est volontairement désactivée, aucun appareil
ne peut donc être appairé. La vue d'un appareil appairé et son bouton
« Synchroniser maintenant » n'apparaissent donc jamais ; la
synchronisation n'échange aucune donnée.

Une fois le mode LAN mis en œuvre, le verrou binaire (API vs Dexie)
doit devenir le verrou à trois valeurs du tableau ci-dessus. La vue
qui utilise le lien ne doit être réactivée qu'avec ce verrou : le verrou
binaire ne distingue pas « Mobile (client) » de « PWA seule », où cette
vue serait un élément de commande mort.

---

## Pages connexes

- [Couche de stockage](../developer/storage-layer.md) - l'abstraction de stockage double
- [Sauvegarde et restauration](../features/backup.md) - transfert manuel des données sans sync
- [`docs/policies/SYNC-ARCHITECTURE.md`](https://github.com/astrapi69/adaptive-learner/blob/main/docs/policies/SYNC-ARCHITECTURE.md)
