# Manual test plan, wave 4: the remaining cases (#4357)

Done on 2026-12-30, after the launcher and the device parts. 45 cases were left
in the group that needs a person. Five already had the form of the template
(TC-0001 and four more). Three go to wave 5, see below. The other 37 became 22.

No real phone, no AI key, no GitHub token and nobody with the languages was
available, so nobody has yet carried out these cases in full. The table says
what was run.

## What was run

Build of `08ff7cbd0` without a server, Chromium, mostly at iPhone size,
German interface, throwaway data.

| TC | Result |
|---|---|
| TC-0108 to TC-0115 | searching: "Ansible" and "KI für Einsteiger" are only found after choosing "Fachgebiet"; the lessons were not judged |
| TC-0116 | up to the button: the file gives nine sections and "9 Lektionen generieren"; nothing was generated |
| TC-0118 | one effect, the default one; the other three were not looked at |
| TC-0122 | the first correction as described; "Auflösung" was not pressed |
| TC-0425 | steps 1 to 3 up to the opened lesson; the backup and the reinstallation were not run |
| TC-0494 | step 2 in Chromium as described; turning the phone was not run |
| TC-0563, TC-0724 | up to what the app hands to the phone: the picture alone, or picture, text and address; the picture was looked at |
| TC-0587 | steps 1, 2 and the opened pair list; the typing mistake finds the French sets; "Weitere anzeigen" is there, without a network too |
| TC-0621 | as described in a browser, without closing an installed app |
| TC-0309, TC-0427, TC-0456, TC-0678, TC-0929 | not run, the names of the buttons were compared with the text files |

## Found on the way

- Test mode (six quick taps on the progress bar) exists in no published build:
  no workflow sets `VITE_TEST_MODE`. The plan said the preview has it. In a
  build made for this check the gesture works. TC-0134 to TC-0137 go to wave 5.
- "Share result" at the end of a lesson is off by default. The old cases did
  not say so, a tester would not have found the button.
- The search on "Discover" forgives one mistake per word. Two swapped letters
  count as two mistakes, so "Spansich" finds nothing. That is how it is built.

## Left for wave 5

TC-0643, TC-0649 and TC-0658 need one set in two versions with a changed answer.
A person cannot get that without a content repository of their own, a test can
serve it. They keep their text until then, together with the rest of TS-0089.

## Retired numbers

| Retired | Now part of |
|---|---|
| TC-0402, TC-0403, TC-0404 | TC-0116 |
| TC-0310 | TC-0309 |
| TC-0340 | TC-0870 |
| TC-0495, TC-0498 | TC-0494 |
| TC-0564 | TC-0724 |
| TC-0566, TC-0726 | TC-0563 |
| TC-0595, TC-0600, TC-0606, TC-0616 | TC-0587 |
| TC-0139 | nothing: no installed app has test mode |
