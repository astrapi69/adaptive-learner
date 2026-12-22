/**
 * ShareResultButton — share a completed lesson's result (#1073).
 *
 * Wires the pure share-text builder + the optional PNG card generator into the
 * app-agnostic {@link ShareButton}, with a motivation-tier-aware label (a great
 * score / record / streak gets a louder CTA; a low score stays quiet but is
 * never hidden). PII-free: only the lesson title + aggregate score leave the
 * device. Shared by the lesson summary and the Dashboard "Continue learning"
 * rows.
 *
 * @example
 * <ShareResultButton result={{lessonTitle, correct, total, scorePct, stars}} />
 */

import {useI18n} from "../../hooks/ui/useI18n";
import {
    buildLessonShareText,
    shareCtaLabel,
    type LessonShareResult,
} from "../../lib/share/lesson-share";
import {renderLessonShareImage} from "../../lib/share/lesson-share-image";
import ShareButton from "../../shared/layout/ShareButton";
import {Button} from "@/components/ui/button";
import {ImageDown} from "lucide-react";
import {shareImageOnly} from "../../lib/share/share-image";
import {notify} from "../../utils/notify";

export interface ShareResultButtonProps {
    /** The completed-lesson result to share (PII-free). */
    result: LessonShareResult;
    /** ShareButton visual variant (the lesson summary uses a button, the
     *  dashboard rows use the icon-only form). */
    variant?: "button" | "link";
    /** Render only the icons, labels as accessible names (dense dashboard
     *  rows): the share button and the share-image button (#4172). */
    iconOnly?: boolean;
    testId?: string;
}

/** Share-the-result control: builds the localized text + PNG card and hands
 *  them to the native share sheet (clipboard fallback on desktop). */
export default function ShareResultButton({
    result,
    variant = "button",
    iconOnly = false,
    testId = "share-result-button",
}: ShareResultButtonProps) {
    const {t} = useI18n();
    const {text, url} = buildLessonShareText(result, t);
    const imageLabel = t("share.share_image", "Share image only");

    /** #2813 - share the card ALONE (no text, no link). A link-only target
     *  like Facebook otherwise posts the link and scrapes the app's single
     *  fixed preview image; with nothing but the file it creates a real photo
     *  post. Falls back to a download where files cannot be shared. */
    async function handleShareImage() {
        const blob = await renderLessonShareImage(result, t);
        const file = blob
            ? new File([blob], "lesson-result.png", {type: "image/png"})
            : null;
        const outcome = await shareImageOnly(file);
        if (outcome === "unavailable") {
            notify.error(
                t("share.image_failed", "The image could not be created."),
            );
        } else if (outcome === "downloaded") {
            notify.success(t("share.image_saved", "Image saved"));
        }
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
        <ShareButton
            text={text}
            url={url}
            label={shareCtaLabel(result, t)}
            variant={variant}
            iconOnly={iconOnly}
            menuLabels={{
                heading: t("share.menu.heading", "Share"),
                facebook: t("share.menu.facebook", "Share on Facebook"),
                linkedin: t("share.menu.linkedin", "Share on LinkedIn"),
                x: t("share.menu.x", "Share on X"),
                whatsapp: t("share.menu.whatsapp", "Share on WhatsApp"),
                copy: t("share.menu.copy", "Copy to clipboard"),
            }}
            getFiles={async () => {
                const blob = await renderLessonShareImage(result, t);
                if (!blob) return null;
                return [
                    new File([blob], "lesson-result.png", {type: "image/png"}),
                ];
            }}
            onShared={(how) => {
                if (how === "copied") {
                    notify.success(
                        t("share.achievement.copied", "Copied to clipboard"),
                    );
                }
            }}
            testId={testId}
        />
        <Button
            type="button"
            variant={iconOnly ? "ghost" : "outline"}
            size={iconOnly ? "icon" : "default"}
            onClick={() => void handleShareImage()}
            title={t(
                "share.share_image_hint",
                "Shares the result card as an image - for networks like Facebook that show only the app image for links.",
            )}
            aria-label={iconOnly ? imageLabel : undefined}
            data-testid="share-result-image"
        >
            <ImageDown aria-hidden="true" />
            {!iconOnly && imageLabel}
        </Button>
        </div>
    );
}
