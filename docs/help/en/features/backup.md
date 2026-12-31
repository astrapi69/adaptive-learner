# Backup and restore

Adaptive Learner can back up your entire learning state into a
single file and restore it on another device, in a fresh
installation, or after switching browsers. You find everything
under **Settings → Data**.

<!-- TODO: Screenshot - Settings → Data with the "Create backup" and "Restore" buttons -->

---

## What the backup contains

A backup is a **complete snapshot**: all data tables (learning
projects, sessions, lesson progress, element-level errors,
gamification with XP/streak/badges, missions, Anki cards, notes
and more), **your own and your downloaded content sets**, and a
**localStorage snapshot** (your contributions, custom learning paths
and local preferences).

### Downloaded sets: in full or as a reference

Your own sets always go into the backup in full. A set you downloaded
goes in as a **reference** (its source, its name and its version) when
its source answers at the moment of the backup and still offers the
set; restoring the backup downloads it again. Every other downloaded
set goes in full: one its source no longer offers, and one whose
source does not answer, for example because you are offline. The file
stays small, and nothing goes missing that could not be downloaded
again.

To put every downloaded set into the backup in full, for example
before you move to a device that has no internet connection, switch
on **Include downloaded content** before you create the backup.

**Also included:** connected content repositories, redeemed invites
and whether the Learning Repository is switched on.
In browser mode the results of your AI content checks come along
too, so the "AI-checked" badge stays.

**Not included** are, for example:

- the access token of a private repository (enter it again after
  restoring);
- the Learning Repository folder, which belongs to the device;
- in server mode, lesson progress and voice recordings that were made
  offline and have not reached the server yet;
- cached search indexes and media lists, the auto-backup counter and the
  LAN-sync position.

The setting whether auto-backup is on, by contrast, is included. In
server mode the app keeps a record in this browser of what is created
offline: up to 50 changes to lesson progress and voice recordings; if
more pile up, the oldest are dropped. It transfers them on its own when
the connection comes back while the app is open, or at the next start
with a connection. Of what is created offline, only what has already
reached the server goes into the backup, so in server mode create a
backup only once the app has run with a connection again after
learning offline and has been able to transfer the changes.

Before the export, the app shows a **"Your backup contains …"**
preview with record counts per area, so you can see what will be
backed up before saving.

---

## Creating a backup

1. Open **Settings → Data**.
2. Switch on **Include downloaded content** if the backup should
   carry every downloaded set in full (off by default, see above).
3. Press **Create backup**.
4. In browser-only mode you can choose a save location directly
   via the File System Access API ("Save to disk"); if the browser
   does not support it, the app downloads the file instead.

**Auto-backup:** In Local mode the app creates snapshots on its own:
every 10 sessions or every 7 days, whichever comes first. It holds the
three newest ones. It is on by default and you can turn it off. It does
not replace a downloaded backup.

---

## Restoring

1. **Settings → Data → Restore**.
2. Choose the backup file.
3. The app imports each table and scrolls to the top to a
   **per-table summary** (added / updated / skipped), so you can
   see exactly what was imported.

If something goes wrong during the import, a **persistent error
notice** (toast) appears that does not disappear on its own - so
you never miss an error. In Developer Mode (Settings > Diagnostics & Support)
the message contains the technical details for a GitHub issue.

If the backup holds downloaded sets as references, the restore
finishes first and then downloads them while the device is online. A
set this device already has is not downloaded again. A notice names
the sets that could not be downloaded; download them later, once you
are online. A reference brings the set's current version, not the one
that was backed up, and your progress carries over as after an update
of the set.

If the set's current version changes exercises you have progress in, it
is not downloaded: download it in My content, where the app shows what
would change and offers to carry over what still matches. A set whose
source is not connected on this device is named with its source; connect
the source under **Settings > Data > Content repositories**.

If the same lesson is on this device and in the backup, the two
are merged: a completed lesson stays completed, unless it was
restarted after that completion. Of two lessons in progress, the
one that got further is kept. The attempts, the best result and
the attempt history of both sides are kept.

### Merge or reset

After you choose the file, the app asks how the backup is applied:

- **Merge** is preselected. It adds what this device lacks and deletes
  nothing. Something you deleted after the backup comes back.
- **Reset to the backup** brings this device exactly to the state of the
  backup: your progress, your own lessons and your downloaded sets.
  Anything added or changed since the backup is removed and cannot be
  brought back. A dialog asks you to confirm before anything happens.

The confirmation dialog first offers to create a backup of the current
state. Take it if you might want something back that the reset removes.

A reset leaves alone: your AI keys, the other learner profiles on this
device, and the lists every profile shares (subjects, badge catalog).

The sets are shared by all profiles on a device, so a reset changes them
for every profile. A reset does not delete a downloaded set the
backup refers to if the device has it already, so it need not be
downloaded again.

A reset happens completely or not at all. If the backup cannot be applied
in full, nothing is changed, and the app tells you so.

A backup that belongs to another profile can only be merged: a reset would
replace everything in your active profile with the other profile's data.

Values kept only in this browser, such as display settings, are applied as
in a merge: what the backup holds replaces yours, what it does not hold
stays.

A setting you changed after the backup returns to the backup's value: a
restore brings back the saved state. Two things are never overwritten: the
profile this device is signed in as, and the device's own diagnostic log and
diagnostics switch. A backup carries the diagnostic log so it can be read
from the file, but restoring it leaves the log of the restoring device alone.
The one-click full backup in **Settings → Data → Data export** contains the
same content as the backup under **Create backup** with **Include
downloaded content** switched off.

---

## Cross-identity import

You do **not** have to be the same user on the same device.

- **On an empty device**, import the backup right at the start (see
  "Backup at first login"). The app then takes over the profile from the
  backup.
- **On a device where you already created a profile**, you can import the
  backup via Settings > Data. If it belongs to another profile, the
  confirmation dialog tells you so before the import. The progress from the
  backup is then assigned to your **active profile** and merged with yours:
  lesson progress, mistakes, runs, recordings, projects and history are
  added, and your own progress stays. XP, streak and settings are taken
  from the backup. Your active profile stays active; no second profile is
  created.

---

## Backup at first login

As long as the app is empty, for example at its first start on a device,
the welcome page offers **Restore from existing backup**. This way,
after a device or browser switch, you immediately get back into your
learning flow.

---

## Both storage modes

Backup and restore work in **both** storage modes - server (API) and
browser-only (Dexie/IndexedDB). The backup is an **`.alb` file** - a ZIP
archive that bundles the data tables, the localStorage snapshot, the
content sets it carries in full and the references to the others. `.alb`
files are accepted under Settings → Data and on the welcome page of an
empty app. Older single-JSON backups still import cleanly, and so do
older backups that carry every downloaded set in full.

A backup from a newer version of the app is restored with
everything this version knows, and a note afterwards names what it
skipped. A backup this version cannot read, because its format is
too new or its version cannot be read, is not imported, and a
message says why.

!!! note "Privacy"
    The backup stays entirely in your hands. It is only stored
    wherever you put it - nothing is sent to a server.

---

## Related pages

- [Settings](../user-guide/settings.md) - an overview of all data actions
- [Multiple content repositories](content-repos.md) - connected repos and redeemed invites travel with the backup
