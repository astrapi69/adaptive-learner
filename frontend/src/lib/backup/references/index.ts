/**
 * Downloaded sets as references in a backup (#4145): what the export names
 * instead of carrying, and the restore's downloads of what it names.
 *
 * @example
 * import {withContentReferences, restoreContentReferences} from "../lib/backup/references";
 */

export {
  partitionContentSets,
  withContentReferences,
} from "./contentReferences";
export {
  contentReferenceLoader,
  restoreContentReferences,
} from "./contentReferenceRestore";
