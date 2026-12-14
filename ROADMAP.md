# Abuja After Hours | Roadmap

## Repository audit (baseline v18)
- Buildless static ESM published from `dist/`; Three.js with CanvasRenderer fallback; plain HTML/CSS UI; no package manager, compiler or configured linter/typecheck. Build gate: ESM syntax checks, Node test suites, Sites static archive, publication and a browser smoke test.
- `game.mjs` runs chapter scenes around `story.mjs`, `campaign.mjs`, `sim.mjs` and `blackout.mjs`. `city.mjs` provides the free-drive UI and interaction adapter; `cityMap.mjs` is the road/stop graph; `cityWorld.mjs` renders it; `career.mjs`/ `hustles.mjs` own economic and job outcomes. `gait.mjs` is shared locomotion presentation.
- Current play: Jabi arrivals, housing, NYSC chapters and destiny, 67 city roads and 21 stops, rides, ten hustles, dispatch variants, market and office careers. Story branches already use separate profile and career keys. Career v1 and the First Week nonce are compatibility boundaries.
- Gaps: repeatable work has no authored long arc; no general phone inbox, district/story flags, faction standing or persistent vehicle condition for the post-service extension. After dark has limited systemic impact. Computer browser can exercise Canvas fallback, not real iOS/WebGL performance.

## Prioritized alternating queue
1. **Expansion:** Jabi Lakefront playable loop, phone hook and three connected missions, adding state without moving old road nodes, stops, or save keys.
2. **Refinement:** Validate links, timers, reward idempotency and legacy saves; refine clear routes, recovery and mobile-friendly choices.
3. **Expansion:** Asokoro/Central Area political branch with contact reactions from the first arc; Airport Road/Lugbe after that, not a disconnected overlay.
4. **Refinement:** Add slower-burn operating costs, traffic response to time-of-day and controller/device profiling without regressing the existing controls.

## Cycle 1 — Jabi Lakefront expansion
- Added 4 roads (2 entry/exit connections), 4 stop scenes and local traffic, lakeshore rail/boardwalk, vendors, low service buildings and evening presentation.
- Shipped three authored missions: The White Receipt → After Closing → Names on the Board. Phone accepts, tracks, retries and preserves the current objective. Two finales send different follow-ups and change faction standing/attention.
- New optional, normalized `career.lakefront` data: mission checkpoint/deadline, attention, respect, faction standings, flags, unlocked district, contacts and ending. `career.cash` and savings/debt are still single-source. Old city, tour, NYSC and First Week keys remain. No changes to ten hustle definitions or 1,728 dispatch combinations.

## Cycle 2 — playability and validation
- Timer begins only when the lights are collected; a simulated drive plus four door traversals takes 42.5 seconds out of 105, leaving traffic and parking margin. Failure or pause-in-phone is explicit; a failed run pays nothing and retries from Stores. Cash/faction credit is applied once per completed mission.
- Map pins and HUD update on each handoff; use the phone to restore the mission pin after browsing the map. A separate Lakefront preview starts by the first stop, with no story-save overwrite. Timed runs and menus preserve the existing active-time pause rules.
- Tests: static ESM syntax, original routing/input/career/first-week/story/visual tests, plus `lakefront.test.mjs` validates mission graph, dialogue options, road ingress/egress, both endings, the actual timed route, wrong-stop/moving-check-in rejection, timers/retry, credit idempotency, and v1 save migration.
- Next: carry the boardwalk decision into distinct Asokoro callbacks; refine post-service exploration UI and real-device performance before widening to the airport corridor.
- Browser smoke: Chrome Canvas fallback accepted the phone job, parked, walked to Zainab and advanced the receipt objective. No physical iPhone/WebGL performance claim.

## Cycles 3–4 — Asokoro and refinement
- Expanded east with four stops, a six-road loop linking two existing Central Area junctions, procedural compounds and a local traffic route. No original routes were moved.
- Three authored missions reuse the free-drive/park/walk/phone loop but add two distinct Lakefront callbacks, a timed impact-sensitive folder, an interactive records question, and a final decision with different follow-up and standings. After the ending, a daily file run gives the district repeat play.
- New optional save data is normalized; previews for both callbacks have isolated saves. Test matrix covers the four callback/finale combinations, connected stops, route driving, timeouts, bad impacts, retry, save/reload, reward idempotence and day rollover. Existing systems remain checked by all earlier suites.
- Next expansion candidate: the Airport Road/Lugbe corridor linked to the Asokoro outcome. Before expanding further, collect real iPhone frame timings and verify longer map routes with touch steering.
- Browser smoke: accepted the private callback in Chrome, parked, walked to Hannah and advanced the case to Records; the other preview opened Kemi’s matching callback and route. Full decision matrix and timed drive verified in Node; no physical iPhone test.

## Continuous story flow
- Successful missions set the next objective and map pin immediately, including the Lakefront-to-Asokoro crossing. The same save, clock, position, and cash carry through. Failed/held runs only restart by choice; timed routes still start at pickup; paid daily jobs remain elective.
- Service-year successes carry directly to the next scene instead of a chapter result menu. Housing now pins the Unity House posting in the city, with the reception interaction resuming the service story. Quick Mission results/retries are unchanged.
- Verified in Chrome: completing Ada’s receipt handoff immediately pins the lights pickup without advancing the clock; Unity House reception opens the posting dialogue directly. Unit tests cover all connected missions, the cross-district endings, legacy gaps, holds, and timers.

## Tactile miniature rendering and editorial HUD
- Cached, procedural relief/roughness palettes for paper, wood, brass, cloth, stone, asphalt, plaster and zinc. Soft 3/4 directional shadows, cool rim/warm fill, layered radial contact shadows and static fine grain; no new external assets.
- Adaptive depth-aware optical pass uses one render target when desktop WebGL2 measures available headroom. Touch devices, reduced-motion settings and slower runs skip it. Canvas draws the same silhouettes, surface color, contact pads and motion without GPU material maps or depth blur.
- Modular installations read mission progress, preserve all routes/mission rules and use small solid foot collision pads clear of mission doors. An isolated boardwalk study starts at the installation; the regular story still shows its progression unobstructed.

### Mobile controls repair
- Portrait no longer locks the launch menu, story or city controls. Rotation clears motion input, and menus remain scrollable. Portrait and landscape browser checks covered launch, pause/resume, Map and Journal.

### Hardware-accelerated startup repair
- Added the missing concrete tactile material and regression coverage for the same floor-mesh initialization used by WebGL.
- Added loading and recovery feedback outside the renderer, including explicit Canvas compatibility mode; save keys and game content are unchanged.

### Quick Missions and career accounts
- Explore Abuja, Wuse 2 Test Drive and Taxi / Ride-hailing are available after Quick Mission character selection; their state does not count toward Story Mode.
- Story Mode stays a continuous NYSC and post-service career. Guest checkpoints stay on the browser. Sites sign-in syncs existing career checkpoints to an account-owned record, with optional import and revision conflict protection.

### Taxi dispatch and street traffic
- [x] Route-distance/tier quotes, automatic Quick Taxi dispatch, live grid map, timed curb boarding and road-level chevrons.
- [x] Street taxi takeover cancels unfinished work, and uses the same dispatch flow. Vehicle integrity, explosion, driver health and medical recovery are separate from fare settlement.
- [x] Shared green-and-white taxi livery; one taxi per five traffic slots. Added dispatch and recovery regression coverage.
