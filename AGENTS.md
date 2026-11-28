# Agent Instructions

Read the relevant existing implementation and design decisions before editing. Preserve unrelated behavior, keep changes scoped, and do not commit or push unless explicitly instructed. Claude owns final aesthetic judgment.

## Testing

Read `C:/Users/nolan/.claude/testing/TESTING_WORKFLOW.md` before writing or running browser tests. The accepted kit is vendored unchanged in `tests/support/`; it needs no machine-local workflow files to run.

Main preview: **4183**, or **4283** in a git worktree (`.git` is a file). Shots preview: **4184**, or **4284** in a worktree. `PREVIEW_PORT` overrides either config's port. Global setup compares served HTML with the current `dist/index.html`, failing with `WRONG_SERVER` on a mismatch, then logs the WebGL renderer. `BASE_URL` uses an external server and skips local server startup and build identity comparison.

Every browser run must use the npm scripts, which acquire the machine-wide lock before building. Never bypass the lock, start a competing browser run, or stop another agent's run. Verify and report `[WebGL UNMASKED_RENDERER]`, worker count, elapsed time and result. Hardware Chromium is the default; `CB_SWIFTSHADER=1` is for compatibility or unavailable hardware only. Keep 1366 x 768, device scale factor 1, without CPU throttling.

| Tier / check | Command | Scope |
| --- | --- | --- |
| 1 Functional | `npm run e2e` | Routine `chromebook-short`, `functional` boot and `functional-gallery` UI/world assertions, excluding `@slow` |
| Slow functional | `npm run e2e:slow` | The `@slow` cases from those same projects |
| Short only | `npm run e2e:short` | Routine `chromebook-short` plus `functional`, excluding slow cases, campaigns and school-gate |
| 2 Visual | `npm run e2e:visual` | Shots config on 4184: `tests/shots/` and `tests/visual/` |
| 3 Performance | `npm run e2e:perf` | `tests/perf/` |
| 4 Full regression | `npm run e2e:full` | All tiers, including campaigns, school-gate and `tests/soak/` |
| Campaigns | `npm run e2e:campaign` | Separate mic-free and speech projects, traces off |
| School gate | `npm run e2e:gate` | Touch-enabled school-gate project, trace off |
| Compatibility | `npm run e2e:compat` | Tier 1 with SwiftShader |
| Visual aliases | `npm run shots`, `npm run shots:fixes` | All shots, or just conditioned fixes review |
| Kit | `npm run test:kit` | Lock and server identity self-tests |
| Types / unit | `npm run typecheck`, `npm test` | TypeScript / existing Vitest tests |

Target a functional spec with `npm run e2e -- tests/e2e/game.collision.spec.ts`. Arguments pass through the lock. Visual tests run for appearance changes; perf for frame-cost changes; full regression for releases, major cross-system changes or an explicit request. Empty visual/perf/soak directories are allowed. Main-config visual collection excludes UI/world gallery specs already collected by its functional project; the shots aliases still include those specs for review.

### Test map

Spec names below are relative to `tests/` and include `.spec.ts`.

| Spec | Coverage | Source areas |
| --- | --- | --- |
| `e2e/smoke.spec.ts` | Boot and page errors | `src/App.tsx`, `src/main.tsx` |
| `e2e/game.spec.ts` | Contradictions, speech fallback, saves, replay, pointer/keyboard/touch; chapter replay is slow | `src/game/`, `src/input/`, `src/audio/`, `src/ui/` |
| `e2e/game.chapter5.spec.ts` | Pickup camera recovery and real NPC click | `src/game/runtime.ts`, `src/scene/cameraRig.ts`, `WorldCamera.tsx`, `WorldController.tsx` |
| `e2e/game.collision.spec.ts` | Bridge, chest, stairs, interaction range, dialogue input suppression | `src/game/world/`, `src/input/`, `src/scene/WorldController.tsx` |
| `e2e/game.district-fixes.spec.ts` | District headings, ropes, vendor access, scenery evidence; New Game Lily/Sara dialogue and 1280x800 cases are slow | `src/game/world/layout.ts`, `src/scene/cameraRig.ts`, `town/`, `models/`, `src/input/` |
| `e2e/game.intro-timing.spec.ts` | Intro/skip reveals mission | `src/game/flow/`, `runtime.ts`, `src/audio/`, `src/ui/` |
| `e2e/game.prompt-bye.spec.ts` | Ask/answer layout and real dismissal in both speech modes; 1280x800 cases are slow | `src/ui/prompts.tsx`, `prompts.css`, `src/game/logic/speechJudge.ts` |
| `e2e/game.reported-fixes.spec.ts` | Camera, Continue input/TTS, library collision, debug unlocks | `src/scene/cameraRig.ts`, `src/input/`, `src/audio/`, `src/game/world/`, `src/dev/`, `src/ui/` |
| `e2e/game.scenery-fixes.spec.ts` | Painter/scenery framing, doorway input, chest/campaign invariants; 1280x800 cases are slow | `src/scene/models/`, `town/`, `cameraRig.ts`, `src/game/world/`, `runtime.ts` |
| `e2e/game.unlock-animations.spec.ts` | Animation order, camera hold, navigation opening, wheel motion; all viewport cases are slow | `src/game/runtime.ts`, `flow/`, `world/`, `src/scene/town/`, `cameraRig.ts` |
| `e2e/game.school-gate.spec.ts` | Full school unlock and real tap/keyboard crossing (Tier 4) | `src/game/flow/`, `world/`, `src/scene/town/`, `cameraRig.ts` |
| `e2e/game.mic-free.campaign.spec.ts` | Full campaign, ending/free roam, geometry budgets (Tier 4) | `src/game/`, `src/ui/`, `src/scene/` |
| `e2e/game.speech.campaign.spec.ts` | Full stubbed-speech campaign, coaching, rescue, fallback (Tier 4) | `src/audio/`, `src/game/`, `src/ui/` |
| `shots/world.spec.ts` | Camera/effect state, draw-call/triangle budgets, captures (functional and visual) | `src/dev/`, `src/scene/`, `src/game/world/` |
| `shots/ui.spec.ts` | UI states, layout, touch targets, captures (functional and visual) | `src/dev/`, `src/ui/` |
| `shots/items.spec.ts` | Item/chest/icon review captures | `src/dev/`, `src/scene/models/`, `src/ui/icons/` |
| `shots/people.spec.ts` | Character/state/portrait review captures | `src/dev/`, `src/scene/models/`, `src/scene/portraits.ts` |
| `shots/fixes.spec.ts` | Conditioned scenery frames and metadata | `src/dev/`, `src/scene/`, `src/game/world/` |
| `perf/perf.spec.ts` | Desktop frame cost across gallery views | `src/dev/`, `src/scene/` |
| `support/kit.selftest.mjs` | Lock serialization/recovery/timeouts, identity checks | `tests/support/` |

All existing E2E specs retain functional assertions even when producing images; their cases remain in routine or slow functional coverage. Triangle/draw-call checks remain functional. Only `shots/perf.spec.ts` moved to `perf/perf.spec.ts`, because it exclusively collects frame-cost measurements.

Run **all Tier 1 and `e2e:slow`** after changes to shared/core systems: game loop/runtime, flow, rules/content, save/progress, input, speech/audio, scene loading, renderer/camera, shared UI shell, world/collision/navigation, build configuration or browser setup. Also run `e2e:slow` for changes to unlock animations/camera, chapter replay/save slots, district dialogue entry, or scenery supports. Speech or progression changes also require `e2e:campaign`; school-gate or progression changes also require `e2e:gate`. Keep the separate long-run projects, existing timeouts and progress-sensitive waits.

One worker is the default. **PW_WORKERS=2 is not eligible here:** no qualifying benchmark is recorded. Do not benchmark without a request. Never use more than two workers.

The lock's read-only semantic state is its `holder` JSON record and `tickets/*.json` queue under `AGENT_TEST_LOCK_DIR` (default `<LOCALAPPDATA or homedir>/agent-test-lock`); modification times are heartbeats. Runs append to `.tmp/test-runs.jsonl`. The unchanged kit establishes holder/queue preconditions before checking outcomes. Gameplay inspection already uses `window.__tt`, including `readGates()` and `readScenery()`; no gameplay state machine is changed by this migration. Unreached harness setup must report `HARNESS_PRECONDITION_FAILED`.

Wait on state for readiness; retain and label timed-mechanic waits. Desktop FPS is a GTX 1080 benchmark, never a Chromebook estimate. Never update snapshots or evidence to make a test pass. Stop when required checks pass; the executor owns migration acceptance. Measured duration: **see acceptance run**.
