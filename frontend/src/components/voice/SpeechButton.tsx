/**
 * SpeechButton — TTS play/stop toggle (Phase 31A).
 *
 * Renders as a small "speaker" icon button. When the user
 * clicks:
 *   - idle  → speak(text), button switches to "speaking" state
 *   - speaking → stop(), button returns to idle
 *
 * Hidden entirely when the browser doesn't support
 * speechSynthesis OR when the user has TTS disabled in
 * Settings (``voicePref.ttsEnabled``). The parent passes
 * ``lang`` for voice selection; defaults to the document
 * language if absent.
 */

import {useEffect, useRef, useState} from "react";

import {useButtonTooltips} from "../../hooks/settings/useButtonTooltips";
import {useI18n} from "../../hooks/ui/useI18n";
import {readVoicePrefs} from "../../lib/voice/voicePref";
import {
    currentVoices,
    isSpeechSynthesisSupported,
    loadVoices,
    resolveVoice,
    speak,
    stop,
} from "../../lib/voice/speech-synthesis";

interface SpeechButtonProps {
    text: string;
    /** BCP-47 language code. Defaults to the user's i18n lang. */
    lang?: string;
    /** Compact (icon-only) vs labelled. */
    label?: string;
    className?: string;
    /** Optional ``data-testid`` suffix; the root gets
     *  ``speech-button-{suffix}``. */
    testId?: string;
}

export default function SpeechButton({
    text,
    lang,
    label,
    className,
    testId,
}: SpeechButtonProps) {
    const {lang: docLang, t} = useI18n();
    const tooltipsOn = useButtonTooltips();
    const [speaking, setSpeaking] = useState(false);
    // Decided in the first render, not in an effect: the button then is in
    // the first frame and cannot re-wrap the text beside it after the
    // controls below were painted (#3752 class).
    const [supported] = useState(isSpeechSynthesisSupported);
    const [voiceList, setVoiceList] = useState<SpeechSynthesisVoice[]>([]);
    const ttsEnabled = useRef(readVoicePrefs().ttsEnabled);

    useEffect(() => {
        if (!supported) return;
        let cancelled = false;
        loadVoices().then((vs) => {
            if (!cancelled) setVoiceList(vs);
        });
        return () => {
            cancelled = true;
        };
    }, [supported]);

    useEffect(() => {
        // Stop speech on unmount so a long message doesn't keep
        // playing after the user navigates away.
        return () => {
            if (speaking) stop();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!supported || !ttsEnabled.current) {
        return null;
    }

    const effectiveLang = lang || docLang || "en";

    const onClick = () => {
        if (speaking) {
            stop();
            setSpeaking(false);
            return;
        }
        const prefs = readVoicePrefs();
        setSpeaking(true);
        speak(text, {
            lang: effectiveLang,
            voice: resolveVoice(
                currentVoices(voiceList),
                effectiveLang,
                prefs.ttsVoiceName,
            ),
            rate: prefs.ttsRate,
            pitch: prefs.ttsPitch,
            onEnd: () => setSpeaking(false),
            onError: () => setSpeaking(false),
        });
    };

    const aria = speaking
        ? t("voice.stop_speaking", "Stop speaking")
        : t("voice.speak", "Read aloud");

    const speakingClasses = speaking
        ? "border-accent bg-[color-mix(in_srgb,var(--accent)_15%,transparent)] text-accent"
        : "border-border bg-transparent text-fg-muted hover:bg-bg-elevated hover:text-fg-primary";

    return (
        <button
            type="button"
            className={`inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-[0.85rem] transition-colors duration-150 ${speakingClasses} ${className ?? ""}`}
            data-testid={testId ? `speech-button-${testId}` : "speech-button"}
            data-speaking={speaking ? "true" : "false"}
            onClick={onClick}
            aria-label={aria}
            title={tooltipsOn ? aria : undefined}
        >
            <span className="text-[0.85rem] leading-none" aria-hidden="true">
                {speaking ? "■" : "▶"}
            </span>
            {label && <span className="leading-none">{label}</span>}
        </button>
    );
}
