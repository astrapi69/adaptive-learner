# Der Lerntyp-Test

Der Test besteht aus 12 Fragen darüber, wie du an neuen Stoff
herangehst. Jede Frage dauert 5-10 Sekunden; der ganze Test
unter zwei Minuten.

## Wie er funktioniert

Jede Frage zeigt 4 Antwortmöglichkeiten. Manche Fragen sind
**Einfachauswahl** (eine wählen), andere **Mehrfachauswahl** (alles
wählen, was passt). Die App zeigt dir an, welcher Typ jeweils
gilt.

Auf Mobil und Touch-Geräten **wischst du nach links oder
rechts**, um zwischen Fragen zu navigieren. Auf dem Desktop
machen das die Pfeiltasten. Ein einmaliger Hinweis auf der
ersten Frage erklärt das.

Hinter jeder Antwort liegt ein Gewicht: wie stark sie dich in
Richtung einer der sechs Lernmethoden (deduktiv, induktiv,
fehlerbasiert, dialogisch, kontextuell, KI-adaptiv) zieht.
Der Rechner summiert die Gewichte, normalisiert auf die
Fragenzahl und erzeugt ein 6-Methoden-Profil.

## Die sechs Methoden auf einen Blick

| Methode | Stärke |
|---|---|
| Deduktiv | Erst Regel, dann Beispiele - theoriegetrieben |
| Induktiv | Erst Beispiele, dann Regel - mustergetrieben |
| Fehlerbasiert | Fehler provozieren und daraus lernen - reibungsgetrieben |
| Dialogisch | Entspanntes Gespräch - austauschgetrieben |
| Kontextuell | Alltagsszenarien - situationsgetrieben |
| KI-adaptiv | Die KI wählt pro Zug - meta-getrieben |

[Die sechs Methoden im Detail](../concept/six-methods.md)

## Dein Profil

Nach der letzten Frage siehst du einen **Radar-Chart**: sechs
Achsen, das Gewicht jeder Methode als Punkt auf ihrer Achse.
Die Form sagt viel:

- **Eine weit herausragende Spitze** = eine dominante Methode.
  Die App stützt sich darauf standardmäßig.
- **Eine runde Form** = ausgeglichener Lerntyp. Die App startet mit
  der Methode, die das höchste Gewicht hat, auch wenn der Vorsprung
  klein ist.
- **Eine flache Form** bei niedrigen Werten = du hast keine
  starken Präferenzen gepickt. Auch in Ordnung; die
  KI-adaptive Methode greift hier besonders gut.

Die Methode mit dem höchsten Gewicht (bei Gleichstand entscheidet
das Alphabet) steht unter dem Chart als **Bevorzugte Methode**. Der
Button **Zusammenfassung vorlesen** liest das Ergebnis vor (Web
Speech API; funktioniert in modernen Browsern).

## Mehrfachauswahl

Wenn eine Frage mehrere Antworten zulässt, wird das Gewicht
jeder Auswahl durch die Anzahl der Picks geteilt. Zwei
Antworten zu wählen trägt insgesamt genauso viel bei wie eine -
so kannst du den Test nicht durch "alles ankreuzen"
verzerren.

## Test wiederholen

Wie du dich beim Lernen siehst, ändert sich mit der Zeit. Mach den
Test mit **„Lernprofil erneut machen"** unter **Einstellungen > Lernen
> Lernprofil** noch einmal. Es zählt das neueste Ergebnis, ab deiner
nächsten Sitzung.

## Test überspringen

Wenn du den Test überspringst, nutzt die App **deduktiv** als
Standardmethode und die Sitzungen sind trotzdem nützlich. Mach
den Test, wenn du soweit bist - es gibt keine Strafe für ein
spätes Nachholen.
