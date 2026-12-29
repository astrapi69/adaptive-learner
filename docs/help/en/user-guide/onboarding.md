# Onboarding

The entry point is deliberately short: the
**quick start** asks for only two fields.

1. **Name** - how the app should address you.
2. **Topic** - what you want to learn. "Spanish grammar",
   "Machine learning basics", "Solo improvisation on the guitar".
   Be specific; this is the anchor for your project.

Everything else (goal, timeframe, minutes per day, language) takes
sensible **defaults**. You can set goal, timeframe and minutes right
after the quick start with "Set up profile".

## Jump right in or set up profile

After submitting, the app offers you two paths:

- **Jump right in** - you land straight on the Dashboard and can
  start a lesson or session.
- **Set up profile** - opens the **onboarding wizard**: one
  question per screen (goal → timeframe → minutes per day →
  current problem → optional learning-style assessment), plus a
  progress bar and "Back". You can press "Next" on every screen,
  also when a field is empty. The answers are saved in both storage
  modes.

The **learning-style assessment is optional**. You find it at the end
of the wizard, on the Dashboard's **Activity** tab and under
**Settings > Learning > Learning profile**. More on this under
[Learning-style assessment](assessment.md).

## Resumable assessment

If you abandon the learning-style assessment partway, the app
remembers the in-flight progress (current question, answers so
far, start time) per project, so you **continue where you left
off**. The Dashboard and Settings offer to **continue** or
**create** your learning profile; you **retake** it in Settings. Once
the profile is computed, the in-flight progress is discarded.

## Optional: current problem

In the "current problem" step you can bring an open question
straight into the project. If you fill it in, the first AI session
starts with this specific obstacle instead of an open "what do you
want to work on?" prompt.

## Subjects

While you type your topic, the quick start may suggest matching
**subjects**. Tap one to assign it to your project. A language subject
unlocks the pronunciation exercise.

## Changing things later

You can change the language at any time under **Settings > General >
Language**. Topic, goal, timeframe and minutes per day cannot be
edited after onboarding, so take the wizard right after the quick
start if you want to set them.

## What is not stored

- **No email**, no password, no account.
- **No analytics**, no third-party trackers.
- **No telemetry** leaves your device in local mode.

Your AI provider sees your messages (that is the point of the AI
request). Adaptive Learner itself only stores what you type -
locally or in the FastAPI backend, depending on which
[storage mode](settings.md) is set.
