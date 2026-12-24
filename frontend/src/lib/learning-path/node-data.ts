/**
 * The data of the learning-path graph's nodes (EXP-022).
 *
 * The graph builder, the filters and the personal path in ``lib`` produce
 * these shapes; the node views in ``components/learning-path`` render
 * them. Declared here, below the UI, so the producers do not import a
 * component module (#4232). The index signatures let React Flow carry
 * the objects as node ``data``.
 *
 * @example
 * ```ts
 * const status: LessonNodeStatus = "in_progress";
 * ```
 */

/** A lesson's state on the path. */
export type LessonNodeStatus =
    | "not_started"
    | "in_progress"
    | "paused"
    | "completed"
    | "mastered";

/** What a lesson node shows and where it leads. */
export interface LessonNodeData {
    lessonNumber: number;
    title: string;
    stars: number;
    status: LessonNodeStatus;
    receptiveMastered: boolean;
    productiveMastered: boolean;
    xp: number;
    exerciseCount: number;
    recommended: boolean;
    locked: boolean;
    lockReason?: string;
    /** Navigation target (set when not locked). */
    setSlug: string;
    setId: string;
    lessonFilename: string;
    [key: string]: unknown;
}

/** What a content-set group node shows. */
export interface SetGroupNodeData {
    setId: string;
    title: string;
    sourceLanguage: string;
    targetLanguage: string;
    completed: number;
    total: number;
    receptiveMastered: number;
    productiveMastered: number;
    collapsed: boolean;
    [key: string]: unknown;
}
