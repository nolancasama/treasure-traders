# Current State

## Status
Playable end to end, with the graphics upgrade and the 22 visual, collision and
interaction fixes, live at https://nolancasama.github.io/treasure-traders/. Next is
hand-playing it on a real Chromebook.

## What Exists
- `docs/BRIEF.md` — the teacher's original brief. `SPEC.md` — frozen v1
  design (the contract). `DESIGN_DECISIONS.md` — why (brief changes, core
  model, art kit, graphics upgrade).
- Scaffold: Vite 8 + React 19 + R3F + three 0.186 + zustand + TypeScript +
  Vitest + Playwright. Vendored `vendor/esl-stt` (v1.0.0) and
  `vendor/esl-pronunciation-coach` (v1.1.0); `src/audio/vendor.ts` is the
  only import point.
- **Core model** (`src/game/content/`, `src/game/logic/`, barrel `index.ts`):
  beat-script interaction API, truth checks, reversible trades, exactly-once
  transactions, five chapters, seeded generator + solver, save/load, speech judges.
- **Art kit** (`src/scene/models/`): stationery, both chests, 20 skinned characters
  (`people.ts` pose-blending rig, lazy faces, talking mouths; `personality.ts` per-person
  idles), Kiwi, props.
- **World** (`src/game/world/`, `src/game/runtime.ts`, `src/scene/`):
  - `town/ground.ts` paving, land, water; `town/districts.ts` all five districts as
    `low`/`tall`/`signs` chunks; `town/builders.ts` shared parts and gates;
    `town/decorations.ts` staged milestone pop-ins; `town/ambient.ts` birds, fish,
    ripples, folk; `town/signs.ts` one text atlas.
  - `Lighting.tsx` + `Atmosphere.tsx` sky, hills, clouds and the afternoon→golden→dusk
    mood; `materials.ts` shared wind and see-through shaders.
  - `cameraRig.ts` (pure, tested) picks conversation shots; `WorldCamera.tsx` feeds the
    see-through holes; `fx/` sparkles and GPU fireworks.
  - Follow views use radius 12, height 8, target height 0.8: Market looks east,
    Festival looks west, and other districts north, with 6m distance yaw blends.
    The library uses (0,6.2,7) and its own pitch at the north-facing yaw;
    conversations and authored paths keep their framing except chest close-ups.
  - **`docs/WORLD_API.md` is the integration boundary** (v1.1, additive).
- **UI + audio** (`src/ui/`, `src/audio/`): `createUI` + `UIHost`, shared `UiIcon` set;
  **`docs/UI_API.md` is the frozen UI boundary.**
- **Integration** (`src/App.tsx`, `src/game/store.ts`, `src/game/flow/game.ts`
  + `presentation.ts`, `src/dev/gameHook.ts`): title orbit, new/continue/chapter replay,
  conversations, trade choreography, chapter clears with milestone shots, finale, free
  roam, saves; `window.__tt` only with `?e2e=1`.
- **Tests:** `npm run typecheck`; `npm test` (unit, including camera sight lines,
  navigation, gate settlement, seated support, chest contacts, fish trajectories,
  bridge rope endpoints and the geometry z-fight audit in `town/zfight.test.ts`).
  `npm run e2e` is Tier 1 (short, boot and fast UI/world gallery checks);
  `npm run e2e:short` runs short/boot only. `npm run e2e:campaign` runs the long
  campaigns in Tier 4; `npm run e2e:full` runs all tiers. Campaign screenshots
  land in `.tmp/shots/game/`. All browser scripts build inside the machine-wide
  lock and record `.tmp/test-runs.jsonl`; unchanged kit support is vendored in
  `tests/support/`. See `AGENTS.md` for the test map and machine workflow.
  Hardware Chromium is the default, SwiftShader only via `CB_SWIFTSHADER=1`
  or `e2e:compat`. Main preview is 4183 (worktree 4283), shots 4184 (4284);
  `PREVIEW_PORT` overrides either. Global setup verifies local build identity
  and logs the renderer; `BASE_URL` retains external-server mode. One worker;
  `PW_WORKERS=2` is not eligible without a recorded benchmark.
  The former Tier 1 passed 135/135 in 1291 s (21.5 min) on 2026-11-28, 1 worker, avg machine CPU 39.4%, renderer ANGLE NVIDIA GeForce GTX 1080 D3D11 (record in `.tmp/test-runs.jsonl`). Desktop benchmark, not a Chromebook figure. The split now lists 115 routine `npm run e2e` cases and 20 `npm run e2e:slow` cases, with no overlap; controller acceptance and timing of the new Tier 1 are pending. `npm run e2e:full` retains both groups and campaigns. After the slow split (2026-11-28): routine `npm run e2e` is 115 tests in 11.3 min (683 s, avg machine CPU 32%); 20 slow tests run with `npm run e2e:slow` and in `e2e:full`. One load flake (`game.collision.spec.ts:169`, harbor chest tap) passed alone on GPU and SwiftShader. Test helpers seed the mic-free setting through `tt.settings.v1` because the title-screen toggle moved to the debug menu (8bf6e61).
  `npm run e2e:gate` exercises the school unlock animation and effective collision.
  `tests/e2e/game.collision.spec.ts` drives the bridge, harbor chest, stage steps and E
  with real keys and taps; it fails against the old bridge and chest colliders.
  `tests/e2e/game.reported-fixes.spec.ts` covers the square camera, Continue with real
  touch, mouse and keys, the library door and the debug menu, with screenshots in
  `.tmp/shots/verify/`. Setting `BASE_URL` points it at the published site.
  `tests/e2e/game.scenery-fixes.spec.ts` adds real gameplay scenery views at
  1366×768 and 1280×800 in `.tmp/shots/scenery/`. Its e2e-only chest preview
  leaves campaign state and saves untouched; `__tt.readScenery()` exposes the
  finale stage, actual rendered lid angle, walkability and camera position.
- **Debug menu:** Ctrl+Alt+D, on the title or in play. Jumps to any chapter or unlocks them
  all, by rewriting the save and reloading.
- **Review galleries:** `?gallery=items|people|ui|world`; `npm run shots` renders them to
  `.tmp/shots/`. `npm run e2e:visual` exposes the same shots config plus
  `tests/visual/`; `npm run e2e:perf` runs `tests/perf/perf.spec.ts` for desktop
  frame cost. No E2E spec was moved to visual because all assert functionality.
  `npm run test:kit` checks the reusable lock and server identity kit.
- **Fix review harness:** controller-owned `npm run shots:fixes` produces paired
  PNG/JSON evidence in `.tmp/shots/fixes/1366x768/` and `1280x800/`. It waits for
  rendered fixture state; unmet setup reports `HARNESS_PRECONDITION_FAILED`.
  Existing read-only `__tt.readGates()` exposes rendered/effective gate state;
  world-gallery `data-fixes-review` exposes camera, player, fish and fixture state.

## Four Fix Batches
- **1:** bench/collision orientation, bridge hinge barrier and rails, gate settlement,
  stage navigation and static chest collision, direction-independent interaction with
  visibility checks, review fixtures. The stage steps are a route: the approach leads
  through three height-aware walk areas onto the 0.60m deck after the arch opens;
  edge solids leave that entrance clear.
- **2:** complete library entrance and camera-aware cutaway, school portal/rollers and
  three-second unlock shot, Page's book support, shared shelf joints and ground audit.
- **3:** supported seated Ume and bench joints, chest soles/platforms/shadows, suspended
  Coming Soon board, shared cottage joints (including east harbor).
- **4:** merged wooden tripod easel, shoreline-derived fish clearance and regression
  controls, adjacent east harbor fence ropes, pier-end joints, complete bridge rope
  posts/spans, and a prize sign on a front counter board below the tent hem.

## Deployment Note
A push deploys only if `npm test` and the build pass in CI. A red test leaves the live
site on the previous build, with no other sign. To check what is live, read
`<meta name="tt-build">` on the page or open the debug menu (Ctrl+Alt+D).

## Current Work
District cameras, stall rotations, stage connections, rope collider and entrance ground are
implemented; see DESIGN_DECISIONS.md. The 2026-11-05 scenery/UI corrections add
full-depth supported stall roofs, repaired canopy/post contacts, separated board
posters, both capped school fence endpoints, painter reach/facing corrections,
and a large Bye above the mic. Unit geometry/rig checks and controller-run prompt
and scenery E2E specs cover these changes. New gameplay screenshot outputs target
`.tmp/shots/scenery/`; this implementation has not run acceptance or generated them.
`__tt.readScenery().painters` reports actual rendered painting/looking moments.
No delegated work is in flight.

## Known Issues
- The z-fight audit covers static geometry with empty chest slots. Filled chest slots
  have overlaps inherited from the item models, left alone because the slots were to
  stay unchanged; they show no flicker in the still frames reviewed.
- Real microphones, real TTS voices and real Chromebook GPUs remain untested.
  Earlier browser runs used SwiftShader; the hardware Chromium default is accepted (GTX 1080 logged). Desktop FPS cannot estimate
  Chromebook performance.
- Chapter 1 has not been hand-played in a real browser yet (the e2e plays it with real
  clicks/keys/taps, and the screenshots were reviewed).
- Wide review views reach roughly 100 draw calls; the follow view is lower. If a
  Chromebook struggles, first reduce `tall` scatter (`SCATTER` in `town/districts.ts`).
- Filled chest stationery plaques retain separately reported inherited overlaps;
  the chest assembly audit gates keep their documented empty-slot scope.

## Next Steps
1. After any scenery change, review the gameplay PNGs in `.tmp/shots/district/` and
   `.tmp/shots/scenery/`; after any unlock change, the motion frames that
   `game.unlock-animations.spec.ts` writes to `.tmp/shots/unlock/`.
2. Hand-play Chapter 1 and the finale at 1366×768 on a real Chromebook, with a real mic.
   Watch frame rate at the Festival Grounds and whether the dithered see-through looks
   right at the school's device pixel ratio.
