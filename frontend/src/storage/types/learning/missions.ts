/**
 * Daily-missions namespace.
 *
 * Split out of the former ``storage/types.ts`` god-file (#354).
 */

export interface IMissionsNamespace {
  getDaily(
    userId: string,
    options?: MissionDailyOptions,
  ): Promise<MissionDailyResult>;
  /**
   * The daily plan's missions for the learner's day (#3852): stores the
   * proposed templates when the day holds none yet, else returns the stored
   * day; the first write of a day wins in both modes. Rejects a proposal
   * that breaks the catalog rules without storing anything. Only
   * ``options.todayIso`` is read: the ids are the day's missions.
   */
  getOrCreateDaily(
    userId: string,
    templateIds: readonly string[],
    options?: MissionDailyOptions,
  ): Promise<MissionDailyResult>;
  regenerate(
    userId: string,
    options?: MissionDailyOptions,
  ): Promise<MissionDailyResult>;
}

export interface MissionDailyOptions {
  count?: number;
  difficultyMix?: import("../../../lib/missions/types").DifficultyMix;
  todayIso?: string;
}

export interface MissionDailyResult {
  missions: import("../../../lib/missions/types").DailyMission[];
  newlyCompleted: import("../../../lib/missions/types").DailyMission[];
}

/** Wire shape from the backend (snake_case ``newly_completed``);
 *  ApiStorage maps it to the camelCase ``MissionDailyResult``. */
export interface MissionDailyResultWire {
  missions: import("../../../lib/missions/types").DailyMission[];
  newly_completed: import("../../../lib/missions/types").DailyMission[];
}
