/**
 * Backup table specs + restore order (#1806 — extracted from backup.ts).
 *
 * The declarative half of the Dexie backup: which tables travel in a
 * backup, how each is user-scoped, whether it restores append-only or
 * newer-side-wins, and the parent-before-child restore order. Mirrors
 * the backend's ``backup_service.py`` / ``sync_service.TABLES``
 * one-for-one so the same JSON file works in both directions.
 */

import {AI_PROVIDERS} from "../../lib/constants";
import type {AdaptiveLearnerDB} from "../dexie/db";

export const BACKUP_FORMAT = "adaptive-learner-backup" as const;
// 1.5.0 — EXP-051 / #2125: the ``set_runs`` table + ``run_id`` on
// ``element_errors`` ride the backup. Backward-compatible: a pre-1.5.0
// backup lacks ``set_runs`` and its element-error rows have no ``run_id``
// (they import as the implicit run 1, materialised lazily on first
// read/write). 1.4.0 added the optional ``local_storage`` snapshot block.
// 1.6.0 — #3363: the API export now carries paused_at / abandoned_at,
// content_hash + the import language pair, cycle_count / cycle_topics and
// the session-note kind. One version for both modes from here on; the
// backend's BACKUP_VERSION must match (parity test in backup-tables.test).
// 1.7.0 — #3445: the ``xp_purchases`` ledger rides the backup. A pre-1.7.0
// backup has none; ownership then migrates from its local_storage snapshot
// the first time a gallery loads (lib/gamification/purchase-ledger.ts).
// 1.8.0 — #3412: an optional ``plugin_settings`` block (connected repos,
// redeemed invites, the Learning Repository switch), added and applied
// frontend-side in both modes (lib/backup/pluginSettingsSnapshot.ts).
// 1.9.0 — #3412: an optional ``ai_validation_results`` block (cached AI
// content-check reports with their AIV-09 signatures), captured and applied
// frontend-side; empty from an API-mode export (lib/backup/aiValidationSnapshot.ts).
// 1.10.0 — #3952: ``element_errors`` gains ``retired_reason``. A backup
// without it restores its retired rows with no reason; such a row reads as
// "author" (storage/lessons/element-errors-dexie.ts).
// 1.11.0 - #4145: an optional ``content_set_refs`` block. A downloaded set
// its source still offers is named instead of carried, and the restore
// downloads it again (lib/backup/references/contentReferences.ts); a reset keeps the
// cached sets it names. An older app skips the block and names it.
// 1.12.0 - #4255: ``due_reviews`` (the retention log) and ``review_runs``
// (review time) ride the backup. An older backup has neither; the log then
// starts empty and the statistics page keeps its stage-1 approximation.
export const BACKUP_VERSION = "1.12.0";

/**
 * The ``user_settings`` fields that never travel in a backup and that a
 * restore never writes: one ``api_key_<provider>`` per AI provider.
 * Derived from ``AI_PROVIDERS`` so a new provider is covered without a
 * second edit (#3367: the hand-written list missed Perplexity). The
 * backend derives its list from the ``AIProvider`` enum the same way.
 */
export const EXCLUDED_USER_SETTINGS_FIELDS: ReadonlySet<string> = new Set(
    AI_PROVIDERS.map((provider) => `api_key_${provider}`),
);

/**
 * Backup tables whose rows are secrets in Dexie mode: the table stays in
 * the file (always present, zero rows) so the shape matches an API
 * backup, but no row is exported and no incoming row is restored.
 */
export const SECRET_TABLES: ReadonlySet<string> = new Set(["api_key_backups"]);

/**
 * Backup-table descriptor. ``store`` is the Dexie table name;
 * ``filter`` says how to scope by user. ``append_only`` flips the
 * restore behaviour (skip duplicates vs newer-side-wins).
 */
export interface BackupTableSpec {
    store: keyof AdaptiveLearnerDB & string;
    timestampField: string;
    appendOnly: boolean;
    scope:
        | "self" // the row IS the user (users table)
        | "user" // row.user_id == userId
        | "via_curriculum" // row.curriculum_id IN curriculums of user
        | "via_project" // row.project_id IN projects of user
        | "via_session" // row.session_id IN sessions of user
        | "via_conversation" // row.conversation_id IN conversations of user
        | "global"; // row is shared across users (subjects taxonomy)
}

export const BACKUP_TABLES: Record<string, BackupTableSpec> = {
    users: {
        store: "users",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "self",
    },
    user_settings: {
        store: "userSettings",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "user",
    },
    learning_projects: {
        store: "learningProjects",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "user",
    },
    learning_profiles: {
        store: "learningProfiles",
        timestampField: "assessed_at",
        appendOnly: false,
        scope: "user",
    },
    curriculums: {
        store: "curricula",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "user",
    },
    learning_topics: {
        store: "learningTopics",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "via_curriculum",
    },
    lessons: {
        store: "lessons",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "via_curriculum",
    },
    learning_sessions: {
        store: "learningSessions",
        timestampField: "started_at",
        appendOnly: true,
        scope: "via_project",
    },
    session_messages: {
        store: "sessionMessages",
        timestampField: "created_at",
        appendOnly: true,
        scope: "via_session",
    },
    session_ratings: {
        store: "sessionRatings",
        timestampField: "created_at",
        appendOnly: true,
        scope: "via_session",
    },
    session_notes: {
        store: "sessionNotes",
        // v1.8.0 / Phase 21B — session_notes is now mutable.
        // Backup-side timestampField stays at ``created_at`` for
        // chronological ordering of the dump; the sync surface
        // uses ``updated_at`` for conflict resolution
        // independently of backup.
        timestampField: "created_at",
        appendOnly: false,
        scope: "via_session",
    },
    progress_commits: {
        store: "progressCommits",
        timestampField: "committed_at",
        appendOnly: true,
        scope: "via_project",
    },
    method_switches: {
        store: "methodSwitches",
        timestampField: "switched_at",
        appendOnly: true,
        scope: "via_project",
    },
    step_evaluations: {
        store: "stepEvaluations",
        // Renamed v1.8.0 / Phase 21A to match the backend column.
        timestampField: "evaluated_at",
        appendOnly: true,
        scope: "via_session",
    },
    imported_conversations: {
        store: "importedConversations",
        timestampField: "imported_at",
        appendOnly: true,
        scope: "user",
    },
    imported_messages: {
        store: "importedMessages",
        timestampField: "timestamp",
        appendOnly: true,
        scope: "via_conversation",
    },
    // v1.9.0 / Phase 22A — taxonomy. Subjects are GLOBAL (the
    // entire taxonomy travels with the backup so a restore on
    // another device preserves the tree). Tags + project_*
    // associations are user-scoped through the existing helpers.
    subjects: {
        store: "subjects",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "global",
    },
    tags: {
        store: "tags",
        timestampField: "created_at",
        appendOnly: false,
        scope: "user",
    },
    project_subjects: {
        store: "projectSubjects",
        timestampField: "created_at",
        appendOnly: true,
        scope: "via_project",
    },
    project_tags: {
        store: "projectTags",
        timestampField: "created_at",
        appendOnly: true,
        scope: "via_project",
    },
    // BACKUP-DIR-EXPORT-01 — bring the Dexie backup up to parity
    // with the backend sync surface (``sync_service.TABLES``).
    // Before this, a Dexie-mode (GitHub Pages) export silently
    // dropped EVERY gamification / progress / SRS / missions row:
    // a backup looked complete but lost the user's actual learning
    // state. These mirror the backend specs one-for-one (all
    // ``scope="direct"`` -> Dexie ``"user"``, mutable, ``updated_at``;
    // ``badges`` is the GLOBAL catalog like ``subjects``).
    user_xp: {
        store: "userXp",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "user",
    },
    badges: {
        store: "badges",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "global",
    },
    user_badges: {
        store: "userBadges",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "user",
    },
    anki_card_suggestions: {
        store: "ankiCards",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "user",
    },
    study_questions: {
        store: "studyQuestions",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "user",
    },
    user_streaks: {
        store: "userStreaks",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "user",
    },
    // #3445 — XP purchase ledger. Append-only: a purchase is recorded once
    // and never edited; the uuid5 id is the same in both modes, so a
    // restore or a sync skips a known row instead of duplicating it.
    xp_purchases: {
        store: "xpPurchases",
        timestampField: "purchased_at",
        appendOnly: true,
        scope: "user",
    },
    lesson_progress: {
        store: "lessonProgress",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "user",
    },
    element_errors: {
        store: "elementErrors",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "user",
    },
    user_missions: {
        store: "userMissions",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "user",
    },
    // #2818/#2824 — the Dexie speechRecordings store shipped with #2816
    // but was never registered here, so every browser-mode backup silently
    // dropped every recording (verified against the real Dexie schema,
    // storage/dexie/db.ts). timestampField uses updated_at like every other
    // mutable table; recordings are edited (re-recorded) in place, not
    // append-only.
    speech_recordings: {
        store: "speechRecordings",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "user",
    },
    // EXP-051 / #2125 — Durchgang (run/pass) bookkeeping. Mutable
    // (``closed_at`` stamped on the run close); direct user scope. Rides the
    // backup so a learner's runs survive Export -> wipe -> Import.
    set_runs: {
        store: "setRuns",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "user",
    },
    // #4255 — the due-review log: one row per due answer, never edited.
    due_reviews: {
        store: "dueReviews",
        timestampField: "answered_at",
        appendOnly: true,
        scope: "user",
    },
    // #4255 — review time per run; ``seconds`` grows with each answer.
    review_runs: {
        store: "reviewRuns",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "user",
    },
    // Phase 65 — API-key rollback cache. In Dexie mode each row holds
    // the key in cleartext (``ApiKeyBackupRow.key``); in API mode the
    // backend holds Fernet ciphertext keyed to the install's secret.
    // Listed here so the file shape matches the backend, but it is in
    // SECRET_TABLES: a Dexie export writes it empty and a Dexie restore
    // skips it (#3367). A row from another install is useless or, as
    // ciphertext, harmful: a rollback would write it as the live key.
    api_key_backups: {
        store: "apiKeyBackups",
        timestampField: "updated_at",
        appendOnly: false,
        scope: "user",
    },
};

/**
 * Order matters for restore: parents before children. Mutable
 * parents first, then the append-only history, then imports.
 */
export const RESTORE_ORDER: readonly string[] = [
    "users",
    "user_settings",
    "learning_projects",
    "learning_profiles",
    "curriculums",
    "learning_topics",
    "lessons",
    "learning_sessions",
    "session_messages",
    "session_ratings",
    "session_notes",
    "progress_commits",
    "method_switches",
    "step_evaluations",
    "imported_conversations",
    "imported_messages",
    // v1.9.0 / Phase 22A — Subjects + Tags taxonomy. Subjects
    // before tags (no dependency); both before the M:N rows
    // that point at them.
    "subjects",
    "tags",
    "project_subjects",
    "project_tags",
    // BACKUP-DIR-EXPORT-01 — gamification / progress / SRS /
    // missions. ``badges`` (the catalog) before ``user_badges``
    // (which references a badge id); the rest are direct user-scope
    // rows with no cross-table FK inside the backup set.
    "user_xp",
    "xp_purchases",
    "badges",
    "user_badges",
    "anki_card_suggestions",
    "study_questions",
    "user_streaks",
    "lesson_progress",
    "speech_recordings",
    "element_errors",
    "user_missions",
    // EXP-051 / #2125 — direct user-scope, no cross-table FK in the backup set.
    "set_runs",
    // #4255 — direct user scope; review_run_id names no row inside the set.
    "review_runs",
    "due_reviews",
    "api_key_backups",
];
