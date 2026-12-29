# Manual test plan, wave 4: the launcher cases (#4357)

Done on 2026-12-29 with the released Linux launcher 2.20.0 (checksum verified,
docker-app-launcher 0.28.0) against a real Docker daemon, in a container with a
virtual display and a throwaway home directory. The main sequence was clicked
through in German; in English only the window, its buttons and the About dialog
were opened, the other English texts come from the package's text file.

40 rewritten cases became 19: they described the same few sequences several
times, still named version 2.8.2, and partly expected things the launcher does
not do. TC-0090 and TC-0092 (browser storage mode) are unchanged and were not
run.

## What was run

| TC | Result |
|---|---|
| TC-0078, TC-0903, TC-0054 | as described |
| TC-0080 | message and buttons as described; "Start Docker" not pressed (no system service in the container) |
| TC-0056, TC-0904, TC-0906 | as described |
| TC-0907 | deviates: the message promises the previous version, "Start" downloads and starts the new one |
| TC-0088 | deviates: red sign while the app runs, port message in English |
| TC-0087, TC-0058, TC-0911 | as described; the reinstall with a project inside was not repeated in the browser |
| TC-0057 | second start refused, one window; raising the window needs a real desktop |
| TC-0097 | deviates: three of nine buttons fit into the initial window |
| TC-0102 | 2.20.0 deletes both directories (#4375); with the corrected configuration they stay and the old image goes, run with `--cleanup` |
| TC-0052, TC-0053, TC-0105, TC-0107 | not run: they need a second user session or Windows |

## Retired numbers

| Retired | Now part of |
|---|---|
| TC-0055, TC-0079, TC-0084, TC-0909 | TC-0078 |
| TC-0081, TC-0083, TC-0905 | TC-0056 |
| TC-0910 | TC-0906 |
| TC-0085 | TC-0088 |
| TC-0059, TC-0086, TC-0089 | TC-0087 |
| TC-0094, TC-0095, TC-0096, TC-0908 | TC-0058 |
| TC-0098, TC-0101 | TC-0911 |
| TC-0103, TC-0104 | TC-0102 |
| TC-0106 | TC-0105 |

Corrected on the way: TC-0911 expected the data volume to be gone after
uninstalling, but the launcher keeps it on purpose; TC-0094 to TC-0096 expected
buttons to disappear, but the launcher only greys them out; TC-0103 expected a
selection during the cleanup, which does not exist.
