/**
 * EditWithPreview (#4141): an editor and its live preview, side by side from
 * the ``lg`` breakpoint, and one at a time below it with a switch.
 *
 * Both panes stay mounted in either layout, so a look at the preview keeps
 * the editor's draft and focus state; the hidden pane carries only
 * ``max-lg:hidden``, which a wide screen ignores.
 *
 * @example
 * ```tsx
 * <EditWithPreview idPrefix={`exercise-${id}`}
 *     editor={<Fields />} preview={<ExercisePreview exercise={ex} valid />} />
 * ```
 */

import {useState, type ReactNode} from "react";

import {Button} from "@/components/ui/button";
import {useI18n} from "../../../hooks/ui/useI18n";

type View = "editor" | "preview";

/** A pane's classes: hidden below ``lg`` unless it is the chosen one. */
function paneClass(chosen: boolean): string {
    return chosen ? "min-w-0" : "min-w-0 max-lg:hidden";
}

export interface EditWithPreviewProps {
    editor: ReactNode;
    preview: ReactNode;
    /** Prefix of every test id, unique per editor on the page. */
    idPrefix: string;
}

export default function EditWithPreview({editor, preview, idPrefix}: EditWithPreviewProps) {
    const {t} = useI18n();
    const [view, setView] = useState<View>("editor");
    const editorPaneClass = paneClass(view === "editor");
    const previewPaneClass = paneClass(view === "preview");

    const switchButton = (target: View, label: string) => (
        <Button
            type="button"
            size="sm"
            variant={view === target ? "default" : "outline"}
            aria-pressed={view === target}
            data-testid={`${idPrefix}-view-${target}`}
            onClick={() => setView(target)}
        >
            {label}
        </Button>
    );

    return (
        <div className="flex flex-col gap-3" data-view={view} data-testid={`${idPrefix}-with-preview`}>
            <div
                role="group"
                aria-label={t("create_lesson.preview.switch_label", "Show the editor or the preview")}
                className="flex gap-2 lg:hidden"
                data-testid={`${idPrefix}-view-switch`}
            >
                {switchButton("editor", t("create_lesson.preview.editor", "Editor"))}
                {switchButton("preview", t("create_lesson.preview.title", "Preview"))}
            </div>
            <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-start">
                <div className={editorPaneClass} data-testid={`${idPrefix}-pane-editor`}>
                    {editor}
                </div>
                <div className={previewPaneClass} data-testid={`${idPrefix}-pane-preview`}>
                    {preview}
                </div>
            </div>
        </div>
    );
}
