/**
 * Lets two backups agree on the ids of the seeded catalogs (#4350).
 *
 * Every install seeds its badges and subjects itself, with random ids and its
 * own ``created_at``. The restore matches such rows by what they are, a badge
 * by its key and a subject by its name below its parent; the comparison needs
 * the same view, or two backups with the same content differ in every row.
 */

type Row = Record<string, unknown>;
type Tables = Record<string, Row[] | undefined>;

/** The columns that point at a seeded catalog, per table. */
const REFERENCES: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  subjects: { parent_id: "subjects" },
  project_subjects: { subject_id: "subjects" },
  user_badges: { badge_id: "badges" },
};

/** What a row is, independent of its id; ``null`` when it cannot be told. */
type KeyOf = (row: Row, byId: ReadonlyMap<unknown, Row>) => string | null;

const badgeKey: KeyOf = (row) => (typeof row.key === "string" ? row.key : null);

/** The names from the root down to the subject. */
const subjectKey: KeyOf = (row, byId) => {
  const names: unknown[] = [];
  const seen = new Set<Row>();
  let current: Row | undefined = row;
  while (current) {
    if (seen.has(current)) return null;
    seen.add(current);
    names.unshift(current.name);
    current = byId.get(current.parent_id);
  }
  return JSON.stringify(names);
};

const CATALOGS: Readonly<Record<string, KeyOf>> = {
  badges: badgeKey,
  subjects: subjectKey,
};

/** Each of ``mine`` whose twin in ``theirs`` has another id: id to twin. */
function twins(mine: Row[], theirs: Row[], keyOf: KeyOf): Map<unknown, Row> {
  const myIds = new Map(mine.map((row) => [row.id, row]));
  const theirIds = new Map(theirs.map((row) => [row.id, row]));
  const open = new Map<string, Row>();
  for (const row of theirs) {
    const key = myIds.has(row.id) ? null : keyOf(row, theirIds);
    if (key !== null) open.set(key, row);
  }
  const found = new Map<unknown, Row>();
  for (const row of mine) {
    const key = theirIds.has(row.id) ? null : keyOf(row, myIds);
    const twin = key === null ? undefined : open.get(key);
    if (key === null || twin === undefined) continue;
    found.set(row.id, twin);
    open.delete(key);
  }
  return found;
}

/**
 * ``mine`` with the catalog ids of ``theirs``: a row that both sides hold
 * under different ids takes the other side's id and seed time, and the
 * references to it follow. Everything else stays as it is.
 *
 * @example
 * const old = alignCatalogs(a.data, b.data);
 */
export function alignCatalogs(mine: Tables, theirs: Tables): Tables {
  const twinsOf = new Map(
    Object.entries(CATALOGS).map(([table, keyOf]) => [
      table,
      twins(mine[table] ?? [], theirs[table] ?? [], keyOf),
    ]),
  );
  const aligned: Tables = { ...mine };
  for (const table of new Set([
    ...Object.keys(CATALOGS),
    ...Object.keys(REFERENCES),
  ])) {
    aligned[table] = mine[table]?.map((row) => {
      const out = { ...row };
      const twin = twinsOf.get(table)?.get(row.id);
      if (twin) {
        out.id = twin.id;
        if ("created_at" in out) out.created_at = twin.created_at;
      }
      for (const [column, parent] of Object.entries(REFERENCES[table] ?? {})) {
        const target = twinsOf.get(parent)?.get(row[column]);
        if (target) out[column] = target.id;
      }
      return out;
    });
  }
  return aligned;
}
