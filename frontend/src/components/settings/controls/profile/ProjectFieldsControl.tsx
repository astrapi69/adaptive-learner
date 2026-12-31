/**
 * ProjectFieldsControl (#4386).
 *
 * Settings > Learning control that lets the learner edit the fields of
 * the ACTIVE learning project after onboarding: topic, goal, timeframe,
 * daily minutes and the current problem. Before this, only the language
 * could be changed later; everything else was fixed at onboarding time.
 *
 * The active project is resolved from localStorage (learnerState), the
 * same source the Dashboard and Session pages use, so the control works
 * in BOTH storage modes (ApiStorage + DexieStorage) through the shared
 * IProjectsNamespace (projects.get / projects.update).
 */

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "../../../../hooks/ui/useI18n";
import FormHint from "../../../../shared/forms/FormHint";
import { SettingsSection } from "../../SettingsSection";
import { readLearnerState } from "../../../../lib/learning/learnerState";
import { getStorage } from "../../../../storage";
import { notify } from "../../../../utils/notify";
import type { LearningProject } from "../../../../types/domain";

export default function ProjectFieldsControl() {
  const { t } = useI18n();
  const [projectId, setProjectId] = useState<string | null>(null);
  const [load, setLoad] = useState<"loading" | "ready" | "failed">("loading");
  const [topic, setTopic] = useState("");
  const [goal, setGoal] = useState("");
  const [timeframe, setTimeframe] = useState("");
  const [dailyMinutes, setDailyMinutes] = useState(0);
  const [currentProblem, setCurrentProblem] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const { projectId: id } = readLearnerState();
    if (!id) return;
    setProjectId(id);
    getStorage()
      .projects.get(id)
      .then((p: LearningProject) => {
        setTopic(p.topic);
        setGoal(p.goal);
        setTimeframe(p.timeframe);
        setDailyMinutes(p.daily_minutes);
        setCurrentProblem(p.current_problem ?? "");
        setLoad("ready");
      })
      // No form then: saving empty fields would overwrite the project.
      .catch((err: unknown) => {
        console.warn("[settings] learning project not loaded", err);
        setLoad("failed");
      });
  }, []);

  // The same limits the backend sets, so both storage modes agree.
  const valid =
    [topic, goal, timeframe].every((text) => text.trim() !== "") &&
    Number.isInteger(dailyMinutes) &&
    dailyMinutes > 0;

  async function save() {
    if (!projectId || !valid) return;
    setSaving(true);
    setSaved(false);
    try {
      await getStorage().projects.update(projectId, {
        topic: topic.trim(),
        goal: goal.trim(),
        timeframe: timeframe.trim(),
        daily_minutes: dailyMinutes,
        current_problem: currentProblem,
      });
      setSaved(true);
    } catch (err) {
      notify.error(t("repo.settings.error.save", "Could not save settings"), {
        error: err,
      });
    } finally {
      setSaving(false);
    }
  }

  if (!projectId || load === "loading") return null;

  if (load === "failed") {
    return (
      <SettingsSection
        title={t("settings.project_fields.title", "Learning project")}
        testid="settings-section-project-fields"
      >
        <p
          className="text-sm text-fg-muted"
          data-testid="project-fields-load-failed"
        >
          {t("repo.settings.error.load", "Could not load settings")}
        </p>
      </SettingsSection>
    );
  }

  return (
    <SettingsSection
      title={t("settings.project_fields.title", "Learning project")}
      testid="settings-section-project-fields"
    >
      <FormHint>
        {t(
          "settings.project_fields.hint",
          "Edit the topic, goal, timeframe and daily minutes of your active learning project.",
        )}
      </FormHint>
      <div className="flex flex-col gap-3" onChange={() => setSaved(false)}>
        <label className="form-field flex flex-col gap-1.5">
          <span className="text-sm font-medium text-fg-primary">
            {t("settings.project_fields.topic", "Topic")}
          </span>
          <Input
            data-testid="project-field-topic"
            maxLength={500}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
        </label>
        <label className="form-field flex flex-col gap-1.5">
          <span className="text-sm font-medium text-fg-primary">
            {t("settings.project_fields.goal", "Goal")}
          </span>
          <Input
            data-testid="project-field-goal"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
          />
        </label>
        <label className="form-field flex flex-col gap-1.5">
          <span className="text-sm font-medium text-fg-primary">
            {t("settings.project_fields.timeframe", "Timeframe")}
          </span>
          <Input
            data-testid="project-field-timeframe"
            maxLength={100}
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
          />
        </label>
        <label className="form-field flex flex-col gap-1.5">
          <span className="text-sm font-medium text-fg-primary">
            {t("settings.project_fields.daily_minutes", "Minutes per day")}
          </span>
          <Input
            data-testid="project-field-daily-minutes"
            type="number"
            inputMode="numeric"
            min={1}
            value={String(dailyMinutes)}
            onChange={(e) => setDailyMinutes(Number(e.target.value) || 0)}
          />
        </label>
        <label className="form-field flex flex-col gap-1.5">
          <span className="text-sm font-medium text-fg-primary">
            {t("settings.project_fields.current_problem", "Current problem")}
          </span>
          <Input
            data-testid="project-field-current-problem"
            value={currentProblem}
            onChange={(e) => setCurrentProblem(e.target.value)}
          />
        </label>
        <div className="flex items-center gap-3">
          <Button
            type="button"
            data-testid="project-fields-save"
            disabled={saving || !valid}
            onClick={save}
          >
            {t("common.save", "Save")}
          </Button>
          {saved && (
            <span
              className="text-sm text-fg-muted"
              data-testid="project-fields-saved"
            >
              {t("settings.project_fields.saved", "Saved.")}
            </span>
          )}
        </div>
      </div>
    </SettingsSection>
  );
}
