# Sync-Architektur

Adaptive Learner ist lokal-first. Im Speichermodus Server (intern API)
speichert das Backend der Desktop-App die Lerndaten; nur weniges bleibt
dabei im Browser, etwa einige Einstellungen und, bis sie übertragen sind,
offline gespeicherte Änderungen (siehe [Einstellungen](../user-guide/settings.md)).
Im Speichermodus Lokal (Browser), intern Dexie genannt, liegen sie in der
IndexedDB des Browsers, in dem die App läuft. Die
**Synchronisation** soll künftig Geräte über das lokale Netz verbinden;
nutzbar ist sie noch nicht (siehe den Abschnitt SYNC-UI-GATE unten). Die vollständige Referenz steht in
[`docs/policies/SYNC-ARCHITECTURE.md`](https://github.com/astrapi69/adaptive-learner/blob/main/docs/policies/SYNC-ARCHITECTURE.md).

---

## Drei Geräte-Rollen

Die Sync-Oberfläche ist je nach Rolle des Geräts unterschiedlich
geplant:

| Rolle | Speichermodus | Sync-UI |
|---|---|---|
| Desktop (Server) | API | QR erzeugen, Status, „Jetzt synchronisieren" |
| Mobil (Client) | Dexie | QR scannen / Link einfügen, Status nach Pairing |
| Nur-PWA | Dexie | keine |

---

## SYNC-UI-GATE: Grundsatz und heutiger Stand

Der Grundsatz lautet: nur anzeigen, was funktioniert. Der LAN-Modus
(Phase 1) ist erst teilweise umgesetzt und noch nicht nutzbar. Der
Bereich *Einstellungen > Daten > Synchronisation* hat deshalb in keinem
Speichermodus ein Bedienelement, das etwas bewirkt:

- **Server** (intern API), den es nur in der Desktop-App gibt: Felder für
  Host und Port und die Schaltfläche „Kopplungscode erzeugen“, alle
  deaktiviert, mit dem Hinweis „Die Kopplung ist in Vorbereitung: Noch
  kann kein Gerät einen Kopplungscode einlösen“.
- **Lokal (Browser)**, intern Dexie genannt: keine Bedienelemente, nur
  der Hinweis „Sync ist noch nicht verfügbar“. Diesen Speichermodus nutzt
  die Browser-Version immer, auch als installierte Web-App (PWA); in der
  Desktop-App kann man ihn ebenfalls wählen.

Die Ansicht, die einen Kopplungslink auf einem anderen Gerät einlöst
(Link einfügen, QR-Code scannen), ist bewusst abgeschaltet; es lässt sich
also kein Gerät koppeln. Die Ansicht für ein gekoppeltes Gerät und ihre
Schaltfläche „Jetzt synchronisieren“ erscheinen deshalb nie; die
Synchronisation tauscht keine Daten aus.

Sobald der LAN-Modus umgesetzt ist, soll das binäre Gate (API vs. Dexie)
zum dreiwertigen Gate aus der Tabelle oben werden. Die Ansicht zum
Einlösen soll erst mit diesem Gate wieder eingeschaltet werden: Das
binäre unterscheidet „Mobil (Client)“ nicht von „Nur-PWA“, wo die Ansicht
ein totes Bedienelement wäre.

---

## Verwandte Seiten

- [Storage-Layer](../developer/storage-layer.md) - die duale Speicher-Abstraktion
- [Backup und Wiederherstellung](../features/backup.md) - manueller Datentransfer ohne Sync
- [`docs/policies/SYNC-ARCHITECTURE.md`](https://github.com/astrapi69/adaptive-learner/blob/main/docs/policies/SYNC-ARCHITECTURE.md)
