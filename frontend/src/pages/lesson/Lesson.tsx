/**
 * /lesson/:setSlug/:setId/:filename — lesson viewer (Phase 44 / EXP-002 /
 * 3B; on the LessonRunner shell since EXP-052 slice 4, refs #3169).
 *
 * A routing wrapper: route params, the mode choice, ``useLessonRun`` (every
 * hook mounted exactly once; the two-phase step state lives in the shell)
 * and the slots in ``LessonChrome.tsx``. Header, progress, footer, Enter
 * shortcut and re-anchoring live once in the shell for all six runners.
 * Storage-mode-agnostic: ``useLesson`` routes through ``getStorage()``, so
 * the page works in API mode AND Dexie-mode (GitHub Pages).
 */

import { useMemo, useState } from "react";
import { useParams } from "react-router";

import { LessonRunner, LESSON_POLICY } from "../../components/lesson/runner";
import { useLessonRun } from "../../hooks/lesson/useLessonRun";
import { maybeReverseLesson } from "../../lib/reverse/reverse-lesson";
import { configForMode } from "../../lib/learning/lessonModeConfig";
import type { LessonMode } from "../../lib/learning/lessonModePref";
import { readDefaultLessonMode } from "../../lib/learning/lessonModePref";

import { TestModeProvider } from "../../hooks/lesson/modes/useTestMode";
import LessonTtsMiniPlayerSlot from "../../components/lesson/tts/LessonTtsMiniPlayerSlot";
import LessonStatusView, {
  resolveLessonStatusKind,
} from "../../components/lesson/steps/LessonStatusView";
import {
  LessonChrome,
  LessonDialogs,
  LessonStepSlot,
  LessonSummarySlot,
} from "./LessonChrome";

interface UrlParams {
  setSlug: string;
  setId: string;
  filename: string;
  [key: string]: string | undefined;
}

export default function LessonPage() {
  const params = useParams<UrlParams>();
  const source = useMemo(
    () => (params.setSlug ?? "").replace(/--/g, "/"),
    [params.setSlug],
  );
  const setId = params.setId ?? "";
  const filename = params.filename ?? "";

  const [lessonMode, setLessonMode] = useState<LessonMode>(() =>
    readDefaultLessonMode(),
  );
  const run = useLessonRun({ source, setId, filename, lessonMode });
  const { lessonResult, flowControl, sourceResult, autoRead } = run;

  const statusKind = resolveLessonStatusKind(
    source,
    setId,
    filename,
    lessonResult.status,
    lessonResult.lesson,
  );
  if (statusKind)
    return <LessonStatusView kind={statusKind} error={lessonResult.error} />;
  if (lessonResult.lesson === null) return null;

  const played = maybeReverseLesson(
    lessonResult.lesson,
    configForMode(lessonMode).cardDirection,
  ) as NonNullable<typeof lessonResult.lesson>;
  const step = sourceResult.step;

  return (
    <TestModeProvider>
      <LessonDialogs
        flowControl={flowControl}
        tension={run.tension}
        lessonTitle={lessonResult.lesson.title}
        setId={setId}
      />
      <LessonRunner
        source={sourceResult}
        policy={LESSON_POLICY}
        onCheckedChange={run.setChecked}
        stepContent={(stepState) => (
          <LessonStepSlot
            stepState={stepState}
            run={run}
            played={played}
            step={step}
            source={source}
            setId={setId}
            filename={filename}
          />
        )}
        summary={() => (
          <LessonSummarySlot
            run={run}
            played={played}
            lessonMode={lessonMode}
            source={source}
            setSlug={params.setSlug ?? ""}
            setId={setId}
            filename={filename}
          />
        )}
      >
        <LessonChrome
          run={run}
          played={played}
          step={step}
          source={source}
          setId={setId}
          filename={filename}
          lessonMode={lessonMode}
          onModeChange={setLessonMode}
        />
      </LessonRunner>
      <LessonTtsMiniPlayerSlot
        tts={autoRead.tts}
        theoryBlock={autoRead.theoryBlock}
        currentStepIndex={lessonResult.currentStepIndex}
        onReadStepAt={autoRead.readTheoryStepAt}
        onEnd={autoRead.endReadAloud}
      />
    </TestModeProvider>
  );
}
