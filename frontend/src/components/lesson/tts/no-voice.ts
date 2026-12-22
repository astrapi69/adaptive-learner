/**
 * The reason a read-aloud control is off (#4170): no voice speaks the
 * language it would read. One wording for the lesson bar's notice and
 * every disabled read-aloud button.
 */

type Translate = (key: string, fallback?: string) => string;

/**
 * "No voice available for {language}" for ``lang``.
 *
 * @param t - The i18n lookup.
 * @param lang - The language code the control would read.
 * @returns The localized reason.
 *
 * @example
 * <button disabled title={noVoiceReason(t, "pt")} />
 */
export function noVoiceReason(t: Translate, lang: string): string {
    return t("lesson.tts.no_voice", "No voice available for {language}").replace(
        "{language}",
        lang,
    );
}
