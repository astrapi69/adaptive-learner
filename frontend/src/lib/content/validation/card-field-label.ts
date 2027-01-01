type Translate = (key: string, fallback: string) => string;

/**
 * The name of a card field in the app language, for a report on a card. A
 * field the app has no word for (an AI check may name any) stays as it is.
 *
 * @example
 * cardFieldLabel(t, "front"); // "Vorderseite"
 */
export function cardFieldLabel(t: Translate, field: string): string {
  switch (field) {
    case "front":
      return t("anki.front", "Front");
    case "back":
      return t("anki.back", "Back");
    case "notes":
      return t("export.report.notes", "Notes");
    default:
      return field;
  }
}
