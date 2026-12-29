# Mehrere Content-Repositories

Lektionen kommen aus **Content-Repositories** - öffentlichen
GitHub-Repos, die strukturierte Lektionssätze bündeln. Du bist
nicht auf den offiziellen Katalog beschränkt: Adaptive Learner
kann mehrere Repositories gleichzeitig laden, eigene verbinden
und kuratierte empfehlen (EXP-023).

<!-- TODO: Screenshot - Einstellungen → Daten → Abschnitt Content-Repositories mit offiziellem Repo + einem eigenen Repo -->

---

## Das offizielle Repository

Das offizielle Repo
[`astrapi69/adaptive-learner-content`](https://github.com/astrapi69/adaptive-learner-content)
ist immer geladen und lässt sich nicht entfernen. Es liefert den
gepflegten Standard-Katalog (Sprachkurse, Python-Grundlagen, Psychologie
und mehr). In der Kachelansicht von **Meine Inhalte** tragen Sätze
daraus das Quell-Badge **GitHub**.

Zusätzlich ist eine Auswahl an Lektionen direkt in die App
**eingebaut** (Bundled), damit die öffentliche GitHub-Pages-Seite
auch ohne Netzwerkverbindung sofort Inhalte zeigt. Existiert ein
Satz sowohl gebündelt als auch im offiziellen Repo, gewinnt die
höhere Version; bei Gleichstand wird die GitHub-Variante bevorzugt.

---

## Ein eigenes Repository verbinden

Unter **Einstellungen → Daten → Content-Repositories** fügst du
eine GitHub-Repo-URL hinzu. Die App prüft das Repo automatisch
(siehe *Trust-Stufen* unten), synchronisiert den Lektionskatalog
und legt ihn lokal im selben Cache ab wie offizielle Inhalte
(Dateisystem im Server-Modus, IndexedDB im reinen Browser-Modus).

- **Manuelle und automatische Synchronisierung.** Du kannst jederzeit
  „Jetzt synchronisieren" drücken; zusätzlich aktualisiert sich jedes
  Repo von selbst, wenn du die App mit Verbindung öffnest und die letzte
  Synchronisierung mehr als 24 Stunden her ist.
- **Trust-Badge.** In der Kachelansicht von **Meine Inhalte** tragen
  Sätze aus deinem Repo ein Badge, das zeigt, wie weit es geprüft ist
  (siehe *Trust-Stufen* unten).

---

## Mehrere Repositories verwalten

Du kannst beliebig viele Repos verbinden. In der Liste unter
**Einstellungen → Daten** kannst du sie:

- **Hinzufügen** über die Repo-URL,
- **Entfernen** (das offizielle Repo bleibt geschützt),
- **Neu anordnen** mit **Nach oben** und **Nach unten** - die
  Reihenfolge bestimmt die **Priorität**. Tragen zwei deiner Repos
  denselben Satz, gewinnt in der Browser-Version das weiter unten
  stehende, und dein eigenes Repo gewinnt immer gegen das offizielle. In
  der Desktop-App mit eigenem Backend gewinnt die höhere Set-Version;
  die Reihenfolge zählt nur bei Gleichstand.

Ältere Installationen mit nur einem verbundenen Repo werden
automatisch in die neue Listendarstellung übernommen.

---

## Repositories teilen

Du kannst ein Repo per **Deep-Link** und **QR-Code** weitergeben.
Ein Link der Form `/add-repo?...` öffnet bei der Empfängerin
direkt den „Repository hinzufügen"-Dialog mit vorausgefüllter URL;
der QR-Code macht dasselbe auf dem Smartphone. So teilst du einen
Kurs mit deiner Lerngruppe ohne manuelles Abtippen.

Einen einzelnen Satz teilst du über den Knopf **Teilen** daneben.
Ein Satz aus dem offiziellen Repository oder aus einem empfohlenen
Repository bekommt einen kurzen Link der Form `/content/set/<id>`.
Er öffnet den Satz direkt; stammt der Satz aus einem Repository, das
die Empfängerin noch nicht hinzugefügt hat, bietet die App an, es
hinzuzufügen. Der Link bleibt gültig, solange der Satz seine Kennung
behält. Jeder andere Satz bekommt einen `/add-repo`-Link, der zuerst
sein Repository hinzufügt.

<!-- TODO: Screenshot - Teilen-Dialog mit QR-Code -->

---

## Trust-Stufen

Jedes verbundene Repo durchläuft eine **automatische technische
Validierung**, die bei jeder Synchronisierung erneut läuft. Daraus
ergibt sich eine Trust-Stufe:

| Stufe | Bedeutung |
|---|---|
| **0** | Noch nicht validiert oder Prüfung fehlgeschlagen. |
| **1** | Technisch gültig: mindestens eine Lektion, kein ausführbarer Inhalt. |
| **3** | **Offiziell empfohlen** - aus der kuratierten Empfehlungsliste. |

Die Validierung ist rein technisch (Struktur + Sicherheit). Eine
inhaltliche/community-basierte Bewertung (Trust 2) braucht einen
gemeinsamen Backend-Dienst und ist derzeit zurückgestellt.

---

## Empfohlene Repositories

Das offizielle Repo pflegt eine kuratierte Liste
(`recommended-repos.json`). Unter **Einstellungen → Daten** gibt es
daraus einen Entdecken-Bereich, in dem du empfohlene Repositories mit
**einem Klick** hinzufügst. Sie erscheinen mit dem Badge **Offiziell**
(Trust 3).


---

## Eigenes Repository registrieren

Unter **Einstellungen → Daten → Quellen** schlägt **Eigenes Repository
registrieren** dein eigenes Content-Repository für das offizielle
Verzeichnis (`recommended-repos.json`) vor, das die repository-übergreifende
Suche liest.

1. Wähle eines deiner verbundenen Repositories oder gib seine
   GitHub-URL und den Branch ein, dann einen Titel und, wenn du magst,
   eine einzeilige Beschreibung.
2. **Einreichung vorbereiten**: die App ermittelt den aktuellen Commit
   des Repositorys, führt dieselbe technische Prüfung aus wie beim
   Verbinden eines Repositorys, liest die Sprachpaare aus der
   `search-index.json` des Repositorys und zeigt den fertigen
   Verzeichnis-Eintrag. Ein Status sagt dir, ob der Eintrag *Lokal
   validiert* oder *Ausstehend - CI validiert* ist.
3. Reiche ihn auf einem von zwei Wegen ein:
    - **Eintrag kopieren** und **Verzeichnis öffnen und vorschlagen**:
      GitHub öffnet die Verzeichnisdatei zum Bearbeiten; füge den
      Eintrag in das Array ein und wähle "Propose changes". GitHub
      erstellt den Fork für dich. Ein Token ist nicht nötig.
    - **Pull Request erstellen**: mit einem GitHub-Token (Einstellungen →
      Integrationen) öffnet die App den Pull Request selbst und zeigt
      dir den Link. Das gibt es nur in der Browser-Version der App; in
      der Desktop-App bleibt der Knopf sichtbar, aber deaktiviert.

Der Pull Request ist auf GitHub öffentlich sichtbar, sobald er
entsteht. Ein Maintainer prüft ihn und führt ihn zusammen, wenn die CI
des Verzeichnisses den festgehaltenen Commit erfolgreich validiert hat
und der Eintrag passt.

---

## Lokale Bewertungen

Du kannst jedem Repo lokal **Sterne** geben. Diese Bewertung ist
rein privat und wird nur auf deinem Gerät gespeichert - sie hilft
dir, deine eigenen Quellen zu ordnen. Community-weite Bewertungen
brauchen ebenfalls einen gemeinsamen Backend-Dienst und sind
zurückgestellt.

---

## Private und Coach-Repositories

Ein Repo kann privat sein (etwa von einer Lehrkraft). Dafür
hinterlegst du pro Repo einen **persönlichen Zugriffstoken**. Der
Token wird lokal (localStorage) gehalten und ist bewusst **nicht**
Teil der exportierbaren Konfiguration, damit er beim Teilen der
Einstellungen nicht versehentlich mitgegeben wird.

---

## Verwandte Seiten

- [Content Browser](content-browser.md) - Sätze finden, filtern, herunterladen
- [Lektionen erstellen](../content-creation/overview.md) - eigene Inhalte beisteuern
- [Backup und Wiederherstellung](backup.md) - verbundene Repos und eingelöste Einladungen reisen mit dem Backup
