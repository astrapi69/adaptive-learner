"""Pins the GHCR publish workflow's load-bearing promises (#2142).

A workflow cannot be unit-tested end to end, but the properties that make
it trustworthy are all statements ABOUT the file, and every one of them
was a real failure mode somewhere: an amd64-only image on Apple silicon,
a package left private so the first user pull 401s, a verification pull
that passes only because the runner is still logged in, and an image that
claims a version it does not carry.

Five-point contract (#2135) applies to this check too: it reports what it
examined, and it fails closed when the workflow is absent - a missing
file is not a passing workflow.
"""

from __future__ import annotations

import os
import re
import subprocess
from pathlib import Path

import pytest

WORKFLOW = Path(__file__).resolve().parents[2] / ".github" / "workflows" / "publish-image.yml"


@pytest.fixture(scope="module")
def workflow() -> str:
    if not WORKFLOW.is_file():
        pytest.fail(f"{WORKFLOW} is missing - a workflow that is gone is not a passing one")
    return WORKFLOW.read_text(encoding="utf-8")


@pytest.fixture(scope="module")
def parsed(workflow: str) -> dict:
    yaml = pytest.importorskip("yaml")
    return yaml.safe_load(workflow)


def test_reports_what_it_examined(parsed: dict) -> None:
    """Point 4: name the surface, so an empty parse cannot read as clean."""
    jobs = parsed["jobs"]
    assert jobs, "no jobs parsed - the check would pass on an empty file"
    print(f"examined {len(jobs)} job(s): {', '.join(jobs)}")
    assert {"build-and-push", "verify-anonymous-pull"} <= set(jobs)


def test_builds_both_architectures(workflow: str) -> None:
    """Apple silicon runs arm64; an amd64-only image refuses or crawls."""
    assert "linux/amd64,linux/arm64" in workflow


def test_runs_on_demand_only_never_on_release_events(parsed: dict) -> None:
    """Option 1 (v2.8.0): created never fires for drafts; published would
    re-run the chain on draft-publish against a non-bit-identical rebuild
    (~48k bytes drift between identical-content builds) - the verified
    artifact must BE the shipped one. The chain runs via workflow_dispatch,
    triggered by the release checklist BEFORE the draft goes visible."""
    triggers = parsed[True] if True in parsed else parsed["on"]
    assert "release" not in triggers, "release-event trigger reintroduced (double-run class)"
    assert "workflow_dispatch" in triggers


def test_dispatch_defaults_to_a_dry_run(parsed: dict) -> None:
    """A manual run must not put a public image outside a real release."""
    triggers = parsed[True] if True in parsed else parsed["on"]
    assert triggers["workflow_dispatch"]["inputs"]["dry_run"]["default"] is True


def test_a_weekly_dry_run_exercises_the_tag_time_gates(parsed: dict) -> None:
    """#3159 item 3: four tag-time publishes in a row (v2.12 to v2.15) failed
    on the size ceiling (#3156) and the page-walker chunk coverage (#3155),
    gates PR CI never runs. A scheduled dry run on develop must run BOTH
    verify jobs (they used to be skipped on a dry run), build their own
    architecture locally instead of pulling, and still run the size ceiling
    and the page render. Nothing may be pushed on that path."""
    triggers = parsed[True] if True in parsed else parsed["on"]
    assert "schedule" in triggers, "no weekly dry run"
    job = parsed["jobs"]["verify-anonymous-pull"]
    assert "if" not in job, "the verify jobs are skipped on a dry run again"
    steps = {step["name"]: step for step in job["steps"] if "name" in step}
    build = next(
        s for name, s in steps.items() if name.startswith("Build this architecture locally")
    )
    assert build["if"] == "needs.build-and-push.outputs.pushed != 'true'"
    assert "--push" not in build["run"] and "docker push" not in build["run"]
    assert "{{.Architecture}}" in build["run"], "the built arch is not asserted"
    pull = steps["Pull without any credentials"]
    assert pull["if"] == "needs.build-and-push.outputs.pushed == 'true'"
    for name in (
        "The published image must respect the size ceiling",
        "The page must APPEAR, not merely respond (#2197)",
    ):
        assert "if" not in steps[name], f"{name!r} is skipped on a dry run"


def test_the_schedule_can_never_be_a_sharp_run(parsed: dict) -> None:
    """A scheduled run has no inputs, so `inputs.dry_run` is null, and the
    expression engine coerces `null == false` to TRUE. Both places that
    decide "sharp" (the green gate's condition and the pushed flag) must
    therefore also require the dispatch event, or the weekly dry run
    (#3159) would publish the develop head under the pyproject version."""
    steps = {
        step["name"]: step for step in parsed["jobs"]["build-and-push"]["steps"] if "name" in step
    }
    sharp = "github.event_name == 'workflow_dispatch' && inputs.dry_run == false"
    gate = steps["Refuse to publish from a commit that was not green"]
    assert gate["if"] == sharp
    resolve = steps["Resolve version and push mode"]
    assert f"pushed=${{{{ {sharp} }}}}" in resolve["run"]
    assert "pushed=${{ inputs.dry_run == false }}" not in resolve["run"]


def test_sets_the_package_public(workflow: str) -> None:
    """A GHCR package is private on first publish; a 401 on the first user
    pull looks exactly like a broken release."""
    assert "visibility=public" in workflow


def test_the_verification_job_never_logs_in(parsed: dict) -> None:
    """A pull that works with CI credentials proves nothing about a user."""
    steps = parsed["jobs"]["verify-anonymous-pull"]["steps"]
    used = [step.get("uses", "") for step in steps]
    assert not any("login-action" in u for u in used), "the anonymous pull job authenticates"
    body = "\n".join(str(step.get("run", "")) for step in steps)
    assert "docker logout" in body


def test_version_disagreement_is_a_hard_failure(workflow: str) -> None:
    """Tag, image and /api/health must be the same string."""
    assert "/api/health" in workflow
    assert "::error::/api/health reports" in workflow
    assert "::error::tag version" in workflow


def test_the_size_gate_runs_against_the_published_image(parsed: dict) -> None:
    """Gating a local build would gate a different artifact than users get."""
    steps = parsed["jobs"]["verify-anonymous-pull"]["steps"]
    body = "\n".join(str(step.get("run", "")) for step in steps)
    assert "verify_image_size.py --image" in body


def test_every_architecture_is_actually_started(parsed: dict) -> None:
    """Built is not run. The first version of this workflow pulled arm64 on an
    amd64 runner and started only amd64, so the arm64 image would have shipped
    without a single process ever having run inside it."""
    job = parsed["jobs"]["verify-anonymous-pull"]
    arches = {entry["arch"] for entry in job["strategy"]["matrix"]["include"]}
    assert arches == {"amd64", "arm64"}, f"only verified on {arches}"
    body = "\n".join(str(step.get("run", "")) for step in job["steps"])
    assert "docker run -d --name verify" in body, "no architecture is started"
    assert "/api/health" in body


def test_verification_runs_on_native_runners(parsed: dict) -> None:
    """Native arm64 runners are free for public repos (probed: ubuntu-24.04-arm
    reports aarch64), which also removes the emulation-only failure class."""
    include = parsed["jobs"]["verify-anonymous-pull"]["strategy"]["matrix"]["include"]
    runners = {entry["arch"]: entry["runner"] for entry in include}
    assert runners["arm64"].endswith("-arm"), f"arm64 verified on {runners['arm64']}"
    body = "\n".join(
        str(step.get("run", "")) for step in parsed["jobs"]["verify-anonymous-pull"]["steps"]
    )
    assert "--platform" not in body, "a forced platform would hide what the runner really pulled"


def test_the_pulled_architecture_is_asserted(parsed: dict) -> None:
    """Proof that the manifest list actually serves per-architecture images."""
    body = "\n".join(
        str(step.get("run", "")) for step in parsed["jobs"]["verify-anonymous-pull"]["steps"]
    )
    assert "{{.Architecture}}" in body
    assert "the manifest list is wrong" in body


def test_the_page_is_executed_not_just_requested(workflow: str) -> None:
    """#2197: the v2.8.0 white page shipped through a fully green chain of
    PROXIES (health JSON, status codes, script tags). The chain must run
    the page in a real browser and demand capability - element visible,
    console clean - plus the bare-container posture (#2198)."""
    assert "verify-container-page.mjs" in workflow
    assert '"debug":false' in workflow
    assert "default-src 'none'" in workflow


WALKER = Path(__file__).resolve().parents[2] / "e2e" / "scripts" / "verify-container-page.mjs"


def test_the_walker_ignores_only_its_own_navigation_aborts() -> None:
    """#3159, second weekly dry run (36614983886): a content-repo fetch
    still in flight when the walk left /content?tab=my reported as a
    failed request. ``net::ERR_ABORTED`` is the browser cancelling its
    own request on navigation, never a network fault, so the walker
    drops exactly that reason, counts it, prints the count (contract
    point 4), and lets a route go network-idle before moving on."""
    if not WALKER.is_file():
        pytest.fail(f"{WALKER} is missing - the page walk is not a passing gate")
    walker = WALKER.read_text(encoding="utf-8")
    assert 'reason === "net::ERR_ABORTED"' in walker
    assert walker.count('reason === "net::ERR_') == 1, "only the navigation abort is excused"
    assert "abortedByNavigation += 1" in walker
    assert "aborted by the walk's own navigation (ignored): ${abortedByNavigation}" in walker
    assert 'waitForLoadState("networkidle"' in walker


def test_the_walker_asserts_the_steps_it_used_to_swallow() -> None:
    """#3319: four steps of the walk ended in ``.catch(() => {})`` - the
    landing language switch, the migration welcome, the dashboard tabs and
    the learning-path map switch. A vanished testid or a dialog in the
    wrong state passed as if clicked.
    Each is now either a loud click (the shared ``click`` helper) or an
    explicit verdict check that pushes a problem; no other ``.catch(() =>
    {})`` may hide a step (the network-idle wait's catch is the documented
    exception, it caps a wait, it does not skip a step)."""
    if not WALKER.is_file():
        pytest.fail(f"{WALKER} is missing - the page walk is not a passing gate")
    walker = WALKER.read_text(encoding="utf-8")
    assert 'await click("landing-lang-de");' in walker
    assert 'getAttribute("data-migration-offer")' in walker
    # #3545: a bare container is the fresh API-mode install #1085 offers the
    # migration welcome on, so the verdict must be "shown" (#3334 asserted
    # "none", the opposite, and failed the v2.16.0 publish). The walk waits
    # for the probe to settle, then dismisses the welcome with a loud click.
    assert '[data-migration-offer="pending"]' in walker
    assert 'migrationOffer !== "shown"' in walker
    assert 'migrationOffer !== "none"' not in walker
    assert 'await click("migration-start-fresh");' in walker
    assert "await click(`dashboard-tab-${tab}`);" in walker
    assert 'await click("learning-path-view-map");' in walker
    swallowed = [line for line in walker.splitlines() if ".catch(() => {})" in line]
    assert swallowed == [
        '        page.waitForLoadState("networkidle", {timeout: 5000}).catch(() => {});'
    ], "a swallowed step is a step that never fails: " + repr(swallowed)


DASHBOARD_DIR = Path(__file__).resolve().parents[2] / "frontend" / "src" / "pages" / "dashboard"
DASHBOARD_TABS = ("activity", "missions", "overview")


def _dashboard_tab_loop(walker: str) -> str:
    """The body of the walker's loop over the three dashboard tabs."""
    head = 'for (const tab of ["activity", "missions", "overview"]) {'
    assert head in walker, "the dashboard tab loop is gone: its chunks would go unproven"
    return walker.split(head, 1)[1].split("\n    }", 1)[0]


@pytest.mark.parametrize("tab", DASHBOARD_TABS)
def test_every_dashboard_tab_renders_the_panel_the_walker_waits_for(tab: str) -> None:
    """The walker waits for ``dashboard-tab-<tab>-panel``; each lazy tab
    component renders it unconditionally, so the panel showing proves the
    tab's chunk arrived."""
    source = DASHBOARD_DIR / f"Dashboard{tab.capitalize()}Tab.tsx"
    assert f'data-testid="dashboard-tab-{tab}-panel"' in source.read_text(encoding="utf-8")


def test_the_walker_waits_for_each_dashboard_tab_panel() -> None:
    """Each dashboard tab's content is a lazy chunk. The v2.19.0 publish
    run 50307578738 clicked through the tabs with a fixed 1200 ms settle
    each and left the dashboard before DashboardMissionsTab arrived on the
    amd64 runner (20 requests aborted by navigation), so a chunk a walked
    route does load was reported as never loaded. The walk waits for each
    tab's panel before it moves on."""
    if not WALKER.is_file():
        pytest.fail(f"{WALKER} is missing - the page walk is not a passing gate")
    loop = _dashboard_tab_loop(WALKER.read_text(encoding="utf-8"))
    assert "await click(`dashboard-tab-${tab}`);" in loop
    assert (
        'await page.getByTestId(`dashboard-tab-${tab}-panel`).waitFor({state: "visible"' in loop
    )


def _excused_patterns(walker: str) -> list[re.Pattern[str]]:
    """The regexes of the walker's ``EXCUSED_UNLOADED`` list, as Python patterns."""
    block = walker.split("const EXCUSED_UNLOADED = [", 1)[1].split("\n];", 1)[0]
    sources = re.findall(r"\[/(.+?)/,", block)
    assert sources, "no excuse patterns found: the check would prove nothing"
    return [re.compile(source) for source in sources]


@pytest.mark.parametrize(
    ("chunk", "excused"),
    [
        ("correction-summary-Ccr1s549.js", True),
        ("Dashboard-DsgT6tb4.js", False),
        ("CorrectionSummaryPanel-Ccr1s549.js", False),
    ],
    ids=["lesson-only-correction-summary", "walked-route", "unrelated-prefix"],
)
def test_the_walker_excuses_the_lesson_only_correction_summary(chunk: str, excused: bool) -> None:
    """#3728: the correction summary (#3575) is a shared chunk imported only
    by the Lesson and ErrorReplayLesson chunks, both excused because a bare
    container has no set. No walked route can load it, so it is excused
    like set-review- (#3155) and the runner-shell chunks (#3159); the
    pattern stays narrow enough that a walked route's chunk is not hidden."""
    if not WALKER.is_file():
        pytest.fail(f"{WALKER} is missing - the page walk is not a passing gate")
    patterns = _excused_patterns(WALKER.read_text(encoding="utf-8"))
    assert any(p.search(chunk) for p in patterns) is excused


@pytest.mark.parametrize(
    ("chunk", "excused"),
    [
        ("useElementLabels-BmtjEMZg.js", True),
        ("Statistics-BmtjEMZg.js", False),
        ("useElementLabelsPanel-BmtjEMZg.js", False),
    ],
    ids=["set-only-element-labels", "walked-route", "unrelated-prefix"],
)
def test_the_walker_excuses_the_set_only_element_labels(chunk: str, excused: bool) -> None:
    """The element-label hook (#4138) is a shared chunk imported only by
    the SetSummary chunk and the lesson summary's review report, both of
    which need a real set that a bare container does not have. No walked
    route can load it, so it is excused like set-review- (#3155) and the
    correction summary (#3728). The v2.19.0 publish run 50300426649 failed
    on exactly this chunk. The pattern stays narrow enough that a walked
    route's chunk is not hidden."""
    if not WALKER.is_file():
        pytest.fail(f"{WALKER} is missing - the page walk is not a passing gate")
    patterns = _excused_patterns(WALKER.read_text(encoding="utf-8"))
    assert any(p.search(chunk) for p in patterns) is excused


# #4165: what is verified and what verifies. The image of a release is the
# tag's; the scripts that verify it are tooling, named by `verify_ref`.


def _step(parsed: dict, job: str, *, name: str | None = None, step_id: str | None = None) -> dict:
    """The one step of ``job`` with this name or id; fails when absent."""
    for step in parsed["jobs"][job]["steps"]:
        if (name is not None and step.get("name") == name) or (
            step_id is not None and step.get("id") == step_id
        ):
            return step
    pytest.fail(f"{job}: no step named {name!r} / id {step_id!r}")


def _checkouts(parsed: dict, job: str) -> list[dict]:
    """Every actions/checkout step of ``job``, in order."""
    steps = parsed["jobs"][job]["steps"]
    found = [s for s in steps if "actions/checkout" in str(s.get("uses", ""))]
    assert found, f"{job} has no checkout step"
    return found


def test_the_verify_job_takes_its_scripts_from_the_tools_commit(parsed: dict) -> None:
    """The first checkout of the verify job holds the page walker and the
    size gate, from verify_sha; a dry run builds the image from its own
    source in a second checkout, so a tools commit never becomes the image."""
    checkouts = _checkouts(parsed, "verify-anonymous-pull")
    assert checkouts[0]["with"]["ref"] == "${{ needs.build-and-push.outputs.verify_sha }}"
    source = [c for c in checkouts if (c.get("with") or {}).get("path") == "image-source"]
    assert len(source) == 1
    assert source[0]["with"]["ref"] == "${{ needs.build-and-push.outputs.source_sha }}"
    assert source[0]["if"] == "needs.build-and-push.outputs.pushed != 'true'"
    # YAML reads " #3159)" in that step's name as a comment, so match the
    # name's start, as test_a_weekly_dry_run_exercises_the_tag_time_gates does.
    builds = [
        s
        for s in parsed["jobs"]["verify-anonymous-pull"]["steps"]
        if str(s.get("name", "")).startswith("Build this architecture locally")
    ]
    assert len(builds) == 1, "no single dry-run build step in the verify job"
    build = builds[0]
    assert re.search(
        r"docker buildx build .*-f image-source/backend/Dockerfile .* image-source$",
        build["run"],
        re.M,
    ), "the dry-run build does not take the image's source as its context"


def test_the_green_gate_checks_the_image_source_and_the_tools_commit(parsed: dict) -> None:
    """The gate checks the tag commit the image comes from, and the verify
    scripts' commit too when it is another one; never just github.sha."""
    steps = parsed["jobs"]["build-and-push"]["steps"]
    names = [s.get("name") for s in steps]
    gate = _step(
        parsed, "build-and-push", name="Refuse to publish from a commit that was not green"
    )
    assert names.index(gate["name"]) > names.index("Resolve version and push mode")
    assert gate["env"]["SOURCE_SHA"] == "${{ steps.resolve.outputs.source_sha }}"
    assert gate["env"]["VERIFY_SHA"] == "${{ steps.resolve.outputs.verify_sha }}"
    assert "github.sha" not in gate["run"]
    assert '--sha "$SOURCE_SHA"' in gate["run"]
    assert '--sha "$VERIFY_SHA"' in gate["run"]


def test_a_sharp_build_checks_out_the_tag_before_it_builds(parsed: dict) -> None:
    """A tag not yet in the registry is built from the tag's tree, wherever
    the run was dispatched from."""
    steps = parsed["jobs"]["build-and-push"]["steps"]
    names = [s.get("name") for s in steps]
    tag_checkout = _step(
        parsed, "build-and-push", name="Check out the tag the image is built from (#4165)"
    )
    assert tag_checkout["with"]["ref"] == "${{ steps.resolve.outputs.source_sha }}"
    assert "steps.state.outputs.exists != 'true'" in tag_checkout["if"]
    assert names.index(tag_checkout["name"]) < names.index("Build (and push) multi-arch")


def test_the_dispatch_names_the_tools_commit(parsed: dict) -> None:
    """verify_ref is optional: empty verifies with the image's own source."""
    triggers = parsed[True] if True in parsed else parsed["on"]
    verify_ref = triggers["workflow_dispatch"]["inputs"]["verify_ref"]
    assert verify_ref["required"] is False
    assert verify_ref["type"] == "string"


TAG_SHA = "a" * 40
DISPATCH_SHA = "b" * 40
TOOLS_SHA = "c" * 40


def _run_resolve(
    parsed: dict,
    tmp_path: Path,
    *,
    sharp: bool,
    version: str,
    verify_ref: str,
    tree_version: str,
    tag_version: str,
) -> tuple[subprocess.CompletedProcess[str], dict[str, str]]:
    """Run the resolve step's own script under bash, the way the runner does,
    against a fake ``git`` that serves the tag's tree. Returns the process
    and the step outputs it wrote."""
    block = _step(parsed, "build-and-push", step_id="resolve")["run"]
    expressions = {
        "${{ github.event_name }}": "workflow_dispatch",
        "${{ github.event_name == 'workflow_dispatch' && inputs.dry_run == false }}": (
            "true" if sharp else "false"
        ),
    }
    for expression, value in expressions.items():
        block = block.replace(expression, value)
    assert "${{" not in block, "an expression the harness does not know - substitute it"

    (tmp_path / "backend").mkdir()
    (tmp_path / "backend" / "pyproject.toml").write_text(
        f'[tool.poetry]\nversion = "{tree_version}"\n', encoding="utf-8"
    )
    tag_tree = tmp_path / "tag-pyproject.toml"
    tag_tree.write_text(f'[tool.poetry]\nversion = "{tag_version}"\n', encoding="utf-8")
    bin_dir = tmp_path / "bin"
    bin_dir.mkdir()
    fake_git = bin_dir / "git"
    fake_git.write_text(
        "#!/bin/sh\n"
        'echo "$*" >> "$GIT_LOG"\n'
        'case "$1" in\n'
        "  fetch) exit 0 ;;\n"
        f"  rev-parse) echo {TAG_SHA} ;;\n"
        f'  show) cat "{tag_tree}" ;;\n'
        "  *) exit 2 ;;\n"
        "esac\n",
        encoding="utf-8",
    )
    fake_git.chmod(0o755)
    outputs = tmp_path / "outputs"
    env = {
        **os.environ,
        "PATH": f"{bin_dir}{os.pathsep}{os.environ['PATH']}",
        "GIT_LOG": str(tmp_path / "git.log"),
        "GITHUB_OUTPUT": str(outputs),
        "GITHUB_SHA": DISPATCH_SHA,
        "GITHUB_REPOSITORY": "Owner/Repo",
        "REGISTRY": "ghcr.io",
        "INPUT_VERSION": version,
        "VERIFY_REF": verify_ref,
    }
    proc = subprocess.run(
        ["bash", "-c", block], cwd=tmp_path, env=env, capture_output=True, text=True, check=False
    )
    written = {}
    if outputs.is_file():
        for line in outputs.read_text(encoding="utf-8").splitlines():
            key, _, value = line.partition("=")
            written[key] = value
    return proc, written


@pytest.mark.parametrize(
    ("verify_ref", "expected_verify"),
    [("", TAG_SHA), (TOOLS_SHA, TOOLS_SHA)],
    ids=["tools-default-to-the-tag", "tools-from-a-named-commit"],
)
def test_a_sharp_run_from_develop_publishes_the_tag(
    parsed: dict, tmp_path: Path, verify_ref: str, expected_verify: str
) -> None:
    """v2.19.0 case: dispatched from develop, whose version has moved on,
    the run reads the tag's version and builds the tag's commit."""
    proc, out = _run_resolve(
        parsed,
        tmp_path,
        sharp=True,
        version="2.19.0",
        verify_ref=verify_ref,
        tree_version="2.20.0",
        tag_version="2.19.0",
    )
    assert proc.returncode == 0, proc.stdout + proc.stderr
    assert out["version"] == "2.19.0"
    assert out["source_sha"] == TAG_SHA
    assert out["verify_sha"] == expected_verify
    assert out["pushed"] == "true"
    assert "refs/tags/v2.19.0:refs/tags/v2.19.0" in (tmp_path / "git.log").read_text()


def test_a_sharp_run_refuses_a_tag_whose_tree_names_another_version(
    parsed: dict, tmp_path: Path
) -> None:
    """The version check reads the TAG's pyproject, not the checkout's."""
    proc, _ = _run_resolve(
        parsed,
        tmp_path,
        sharp=True,
        version="2.19.0",
        verify_ref="",
        tree_version="2.19.0",
        tag_version="2.18.0",
    )
    assert proc.returncode != 0
    assert "::error::tag version 2.19.0 != backend/pyproject.toml 2.18.0" in proc.stdout


@pytest.mark.parametrize(
    "verify_ref",
    ["develop", "c" * 39, "C" * 40, "c" * 40 + "\nexit 0"],
    ids=["branch-name", "short-sha", "upper-case", "trailing-line"],
)
def test_verify_ref_takes_only_a_full_commit_sha(
    parsed: dict, tmp_path: Path, verify_ref: str
) -> None:
    """A branch moves; the release evidence names a commit. Fail closed."""
    proc, _ = _run_resolve(
        parsed,
        tmp_path,
        sharp=True,
        version="2.19.0",
        verify_ref=verify_ref,
        tree_version="2.19.0",
        tag_version="2.19.0",
    )
    assert proc.returncode != 0
    assert "::error::verify_ref must be a full 40-character commit SHA" in proc.stdout


def test_a_dry_run_builds_the_dispatched_commit_without_a_tag(
    parsed: dict, tmp_path: Path
) -> None:
    """The weekly schedule and a default dispatch need no tag."""
    proc, out = _run_resolve(
        parsed,
        tmp_path,
        sharp=False,
        version="",
        verify_ref="",
        tree_version="2.20.0",
        tag_version="9.9.9",
    )
    assert proc.returncode == 0, proc.stdout + proc.stderr
    assert out["version"] == "2.20.0"
    assert out["source_sha"] == DISPATCH_SHA
    assert out["verify_sha"] == DISPATCH_SHA
    assert not (tmp_path / "git.log").exists(), "a dry run touched git"
