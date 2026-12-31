# Manual test plan, wave 4: the device and server cases (#4357)

Done on 2026-12-30. 54 cases that need a real device, a real voice, a real AI or
an own server became 27: many described the same sequence once per step or once
per storage mode. No real phone, no real AI key and no speech output was
available, so nobody has yet carried out the device parts as written. The table
says what was run.

## What was run

App 2.20.2 with its own server in a container, Chromium, partly at iPhone size,
throwaway data, German interface unless noted.

| TC | Result |
|---|---|
| TC-0032 | import, move and reload as described, and the new order stays; the edit step and closing an installed app were not run |
| TC-0840 | all five kinds open, each with the title the case names; one lesson and one replay round started; the note-and-reload step was not run |
| TC-0794 | download as described; after a restart of the server the sets are still there; the launcher itself was not used |
| TC-0788 | built app with simulated long notes in a window 380 pixels high: the X stays at the top, Escape closes; the bottom buttons come after scrolling |
| TC-0010 | the jump and the message as described, without a keyboard |
| TC-1035 | the one-line header and "Options" as described, without a keyboard |
| all others | the names of tabs, buttons and lessons were compared with the running app or the text files, the steps were not carried out |

## Found on the way

- "Repeat everything" on the learning path resets score, stars and study time. The way to a
  review session is "Retry errors" there, and the way to the replay of one
  lesson is "Fix mistakes" at the end of that lesson.
- A theory text is read in the language being learned. TC-0995 and TC-1042
  asked for a German lesson, which the German interface does not offer, so they
  use the French set now.
- The desktop update notice does not appear in the development server, because
  React runs effects twice there. The built app shows it.

## Retired numbers

| Retired | Now part of |
|---|---|
| TC-0040, TC-0051 | TC-0032 |
| TC-0756, TC-0757, TC-0758 | TC-0755 |
| TC-0763 | TC-0762 |
| TC-0767, TC-0770, TC-0771 | TC-0768 |
| TC-0773, TC-0774, TC-0776, TC-0777 | TC-0772 |
| TC-0775, TC-0921 | TC-0920 |
| TC-0778, TC-0782 | TC-0779 |
| TC-0791 | TC-0790 |
| TC-0793, TC-0971 | TC-0792 |
| TC-0797 | TC-0087 |
| TC-0850, TC-0861, TC-0872, TC-0883, TC-0895 | TC-0840 |
| TC-0011, TS-0003 | nothing: it said to work through open issues, which is no test |
