# Sync architecture

Adaptive Learner is local-first. In the Server storage mode (internally
API) the desktop app's backend stores the learning data; only a little
stays in the browser, for example some settings and, until they are
transferred, changes saved offline (see [Settings](../user-guide/settings.md)).
In the Local (Browser) storage mode, internally called Dexie, the
learning data is kept in the IndexedDB of the browser the app runs in.
**Syncing** is meant to connect devices over the local network in the
future; it is not usable yet (see the SYNC-UI-GATE section below).
The full reference is in
[`docs/policies/SYNC-ARCHITECTURE.md`](https://github.com/astrapi69/adaptive-learner/blob/main/docs/policies/SYNC-ARCHITECTURE.md).

---

## Three device roles

The sync UI is planned differently depending on the device's role:

| Role | Storage mode | Sync UI |
|---|---|---|
| Desktop (server) | API | generate QR, status, "Sync now" |
| Mobile (client) | Dexie | scan QR / paste link, status after pairing |
| PWA-only | Dexie | none |

---

## SYNC-UI-GATE: principle and current state

The principle is: only show what works. LAN mode (phase 1) is only
partly implemented and not usable yet, so the area *Settings > Data >
Sync* has no working control in either storage mode:

- **Server** (internally API), which exists only in the desktop app:
  fields for host and port and the button "Generate pairing code", all
  disabled, with the notice "Pairing is in preparation: no device can
  redeem a pairing code yet."
- **Local (Browser)**, internally called Dexie: no controls, only the
  notice "Sync is not available yet." The browser version always uses
  this storage mode, also as an installed web app (PWA); in the desktop
  app it can be chosen as well.

The view that redeems a pairing link on another device (paste link, scan
QR code) is deliberately switched off, so no device can be paired. The
view for a paired device and its "Sync Now" button therefore never
appear; sync exchanges no data.

Once LAN mode is implemented, the binary gate (API vs. Dexie) is to
become the three-way gate from the table above. The redeem view is to be
switched back on only with this gate: the binary one does not
distinguish "Mobile (client)" from "PWA-only", where the view would be a
dead control.

---

## Related pages

- [Storage layer](../developer/storage-layer.md) - the dual storage abstraction
- [Backup and restore](../features/backup.md) - manual data transfer without sync
- [`docs/policies/SYNC-ARCHITECTURE.md`](https://github.com/astrapi69/adaptive-learner/blob/main/docs/policies/SYNC-ARCHITECTURE.md)
