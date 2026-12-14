# After Hours: Abuja — editable source
Source snapshot of the published v26 build, including the updated Taxi Shift, Story Mode, Quick Mission, city, artwork, account-save backend and automated tests. The game code is shipped as native ES modules; the files in `dist/` are the editable frontend source.

## Start in Antigravity on Windows
1. Extract the whole ZIP, then open **After-Hours-Abuja** (the folder containing `package.json`) in Antigravity.
2. Open its terminal and run `npm run dev`. Use Node.js 24 LTS; there are no npm packages to install. If PowerShell blocks `npm.ps1`, run `npm.cmd run dev`.
3. Open **http://localhost:4173/** in a browser, not the HTML file directly. If the port is occupied, run `npm run dev -- --port 4174` and use that port.
4. Restart the dev server and refresh after editing; it bundles the current source when it starts. Use `npm run build` to rebuild the Worker bundle. The local practice sign-in uses an in-memory database that resets when you stop the server. To keep local progress across restarts, play as a guest in the same browser and at the same local address. The preview is for local development, not for public hosting.

For a quick frontend-only preview with no account sync, use `py -m http.server 8000 --bind 127.0.0.1 --directory dist`, then open http://localhost:8000/.

## Where to edit
| What | Files |
| --- | --- |
| Launch menu, mode/character selection, Jabi opening | `dist/index.html`, `dist/game.mjs`, `dist/launch.css` |
| NYSC story and dialogue | `dist/story.mjs`, `dist/campaign.mjs`, `dist/storyFlow.mjs` |
| Taxi dispatch, fares, pickup rules, recovery | `dist/taxiDispatch.mjs`, `dist/hustles.mjs`, `dist/city.mjs` |
| City layout, driving, traffic and taxi appearance | `dist/cityMap.mjs`, `dist/wuseMap.mjs`, `dist/cityWorld.mjs`, `dist/streetLife.mjs`, `dist/trafficModels.mjs` |
| City HUD, minimap and controls | `dist/city.html`, `dist/city.css`, `dist/editorial.css`, `dist/input.mjs` |
| Career economy, side jobs, checkpoints | `dist/career.mjs`, `dist/hustles.mjs`, `dist/careerStorage.mjs`, `dist/saveSchema.mjs` |
| Later story arcs | `dist/lakefrontData.mjs`, `dist/lakefront.mjs`, `dist/asokoroData.mjs`, `dist/asokoro.mjs` |
| Hosted saves | `worker/index.mjs`, `drizzle/0001_career_saves.sql` |

`BIBLE.md`, `ROADMAP.md` and `SURVIVAL.md` explain the game's design and canon. The Three.js implementation and its license are included.

## Run the checks
- Core: `node test.mjs`
- Taxi: `node taxiDispatch.test.mjs`
- Account saves: `npm test` (`npm.cmd test` if needed)
- All regressions in PowerShell: `Get-ChildItem *.test.mjs | ForEach-Object { node $_.FullName; if ($LASTEXITCODE -ne 0) { throw $_.Name } }`

## Build and deployment
The build generates `dist/server/index.js` from the Worker and the frontend. Edit the source files above, not that generated bundle. The ZIP excludes production credentials, the live database, and individual players' saves. The Sites manifest uses a project-ID placeholder so this copy is not connected to the live game. For production, use your own Sites project and D1 binding with the included migration; the account-save endpoint expects identity supplied by a trusted hosting layer. Do not publish the mock sign-in preview server.
