type Translate = (key: string, fallback?: string) => string;

interface IncludeContentOptionProps {
    /** Whether every downloaded set goes into the backup in full. */
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
    t: Translate;
}

/**
 * The export option "Include downloaded content" (#4145). Off, which is the
 * default, a downloaded set its source still offers goes into the backup as
 * a reference and a restore downloads it again; on, every downloaded set
 * goes in full. Own sets and sets nothing could bring back go in full
 * either way (owner decision on #4145, 2026-12-23).
 *
 * @example
 * <IncludeContentOption checked={include} onChange={setInclude} t={t} />
 */
export function IncludeContentOption({
    checked,
    onChange,
    disabled = false,
    t,
}: IncludeContentOptionProps) {
    return (
        <label
            className="mt-3 flex cursor-pointer items-start gap-2 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60"
            data-testid="backup-include-content"
        >
            <input
                type="checkbox"
                className="mt-1 size-4 shrink-0"
                checked={checked}
                disabled={disabled}
                onChange={(event) => onChange(event.target.checked)}
                data-testid="backup-include-content-toggle"
            />
            <span className="flex flex-col">
                <span className="text-sm font-medium text-fg-primary">
                    {t("backup.include_content", "Include downloaded content")}
                </span>
                <span className="text-sm text-fg-secondary">
                    {t(
                        "backup.include_content_hint",
                        "When this is off, sets you downloaded go into the backup as a reference and are downloaded again when you restore it, which keeps the file small. Your own sets, sets their source no longer offers and sets whose source does not answer always go in full.",
                    )}
                </span>
            </span>
        </label>
    );
}
