/**
 * useHasVoiceFor (#4170): whether the browser offers a voice that speaks
 * a given language, for a read-aloud control that must know it before the
 * first click (the lesson bar's "Read all", the theory step's button).
 */

import {useEffect, useState} from "react";

import {
    currentVoices,
    hasVoiceFor,
    isSpeechSynthesisSupported,
    loadVoices,
} from "../../../lib/voice/speech-synthesis";
import {readVoicePrefs} from "../../../lib/voice/voicePref";

/**
 * Loads the voice list once and answers {@link hasVoiceFor} for ``lang``
 * with the voice the learner chose in Settings. ``true`` without a
 * language, without speech synthesis and while no voices are offered, so
 * a control turns off only on a known miss.
 *
 * @param lang - BCP-47 code of the text the control reads.
 * @returns ``false`` when voices are offered and none speaks ``lang``.
 *
 * @example
 * const voiceMissing = !useHasVoiceFor(lesson.target_language);
 */
export function useHasVoiceFor(lang: string | null | undefined): boolean {
    const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
    useEffect(() => {
        if (!isSpeechSynthesisSupported()) return;
        let cancelled = false;
        loadVoices().then((loaded) => {
            if (!cancelled) setVoices(loaded);
        });
        return () => {
            cancelled = true;
        };
    }, []);
    if (!lang) return true;
    return hasVoiceFor(currentVoices(voices), lang, readVoicePrefs().ttsVoiceName);
}
