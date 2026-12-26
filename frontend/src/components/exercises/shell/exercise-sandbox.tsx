/**
 * Exercise sandbox (#4141): a subtree in which an exercise renders and
 * answers exactly as in a lesson but records nothing for the learner.
 *
 * The renderers already leave persistence to their surface through
 * ``onComplete``; the one path that writes on its own is the hint reveal
 * (XP spend + the SRS hint mark in ``ExerciseHint``). That path reads
 * {@link useExerciseSandbox} and skips both inside a sandbox, so the Lesson
 * Creator's preview can mount the real renderers without touching the
 * learner's XP or review schedule. Inside a sandbox the renderers also leave
 * the focus where it is: they do not focus their answer field on mount.
 *
 * @example
 * ```tsx
 * <ExerciseSandboxProvider>
 *     <ExerciseDispatcher step={step} setId="preview" lessonId="preview"
 *         onComplete={async () => {}} />
 * </ExerciseSandboxProvider>
 * ```
 */

import {createContext, useContext, type ReactNode} from "react";

const ExerciseSandboxContext = createContext(false);

/** Marks everything below it as a sandbox: answers and hints record nothing. */
export function ExerciseSandboxProvider({children}: {children: ReactNode}) {
    return (
        <ExerciseSandboxContext.Provider value={true}>
            {children}
        </ExerciseSandboxContext.Provider>
    );
}

/** True inside an {@link ExerciseSandboxProvider}, false everywhere else. */
export function useExerciseSandbox(): boolean {
    return useContext(ExerciseSandboxContext);
}
