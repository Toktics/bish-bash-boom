# Submission preflight — 30 November 2026

Current result: identified source faults are fixed, deployed and verified. Release source `42afc08d1e40656e66af8e3a0e62b583cbaa3c63`; [Pages run 46441659746](https://github.com/Toktics/bish-bash-boom/actions/runs/46441659746) passed build, tests and deployment. All 55 live files match the packaged demo byte for byte (`live-verification.json`). The reported physical-phone hitch still needs a repeat on Martin's affected device before calling mobile performance signed off. No publisher submission has been made. This report supersedes the earlier audit's performance assumptions.

## Identity and release inputs

Bish Bash Boom!, formerly Boing Ball Brawl; repository `Toktics/bish-bash-boom`; demo https://toktics.github.io/bish-bash-boom/. Started from clean `c64d586`, with prior game source `6a1164b`. Before changes, all local submission ZIP entries matched `dist`, and the live HTML matched that build. No unrelated project files were changed.

## Findings and corrections

- Bombs and clean sweeps deliberately stopped the whole loop for 35–40ms, including simulation and network updates. Removed that global stop while retaining particles, sound, shake and reactions.
- Pit fullness changes rebuilt ring geometry; bomb fuses rebuilt tube geometry repeatedly while burning. Gauges now share prebuilt geometry; fuse burn changes an existing draw range. Regression checks verify buffer identities remain stable.
- Burst and spark meshes repeatedly allocated during rounds. A bounded mesh/object pool is reused through expiry and round resets. Spark spawning also accounts for refresh rate.
- Mobile rendering used up to 2× DPR, 2048² shadows, 180 particles and six trail dots. Coarse-pointer devices now cap DPR at 1.5, use 1024² shadows, 96 particles, three dots and one bomb point light. At a 2× phone DPR the canvas uses 43.75% fewer pixels, with 75% fewer shadow texels; these are workload reductions, not measured phone FPS gains.
- Frequent unchanged HUD text/position writes and forced animation reflows added avoidable layout work. Avoid unchanged writes, batch mascot anchor reads ahead of HUD writes, cache input canvas bounds until resize, and restart burst animations using Web Animations.
- Remote balls were rendered at snapshot positions. Client-only visual poses now blend between 20Hz authoritative updates and avoid rewinding flight progress. Gameplay state, scoring and packed network messages retain host authority.
- A lobby leadership race could discard the successor's roster before a follower received its leader event. Followers now request the elected host's roster; a deterministic regression reproduces that order.
- A malformed three-entry saved quest list could crash later rendering. Validate saved quests, counters and equipped/owned cosmetics, preserving valid saved progress and falling back safely otherwise.
- Netlib 0.0.21 registers a deprecated unload listener. A narrowly scoped Vite transform changes its registration and matching removal to pagehide. Production bundles were inspected. A restored bfcache page returns home instead of keeping a disconnected room UI.

## Verification evidence

- `unit-results.txt`: 21 tests pass, including 60 complete simulated rounds, packet validation/ownership, bot fill/takeover, rematch/pause, keyboard/modal and canceled-pointer behavior, failed ads/SDK lifecycle, election race, visual smoothing, geometry/pool reuse, denied storage and malformed saves.
- `network-results.json`: real hosted signaling and native WebRTC peers completed paced full rounds with two, three and four humans; all peers agreed on rankings and human deliveries registered. Three humans left seat 3 as an active bot. Also passed shared pause/resume, late/fifth-player rejection, missing-host-traffic recovery, same-room rematches, guest-to-bot takeover, active-host departure and lobby host election. Peers ran on one computer; this does not verify separate-network relay behavior.
- Native Safari/WebKit UI: fresh home, first-flick tutorial and keyboard delivery, BISH/BASH bursts, ongoing bomb/fuse/spark/gauge rendering, complete solo round, podium, rematch, paused settings, return to menu, live room connection and bot labels. Checked portrait 390×844 gameplay and landscape 844×390 settings/lobby with Start visible. Settings content scrolls in landscape. Reloaded final packaged build and verified saved quest progress menu. Console during the solo check showed one unused skull preload warning and no runtime error. This is desktop WebKit responsive mode, not an iPhone.
- `baseline-profile.json`: old Chrome build at 360×640, 2× DPR, coarse pointer, unthrottled desktop. 1,200 frames; p95 17.6ms; one frame above 33.4ms. It also showed repeated buffer uploads and DOM geometry reads. A long RAF/reflow diagnostic was observed without a proven source attribution. No matched optimized Chrome benchmark was obtained because Chrome was in active use; no before/after FPS improvement is claimed.
- `build-results.txt`, `artifacts.jsonl`, `bundle-checks.json`: TypeScript and all three production builds pass; every byte in each 55-file ZIP verified against its build. Production preview code absent; pagehide listener registration/removal present. Vite retains its large bundle advisory (~680KB JS, ~180KB gzip).
- `npm audit --omit=dev`: zero reported production dependency vulnerabilities at the check time.

The successful Pages workflow reports a Node 20 action deprecation advisory; its build, tests and deployment all completed. This is maintenance work for the CI actions, not a failed game build.

## Submission judgment and remaining checks

Use the public demo/submission ZIP for the initial concept pitch. It works without a Poki account or portal SDK and already uses real multiplayer; publisher onboarding is configuration/integration verification, not a promise of a future multiplayer implementation. Poki and CrazyGames SDK ZIPs are prepared variants, not portal-certified releases.

Before claiming the mobile hitch resolved, repeat a full round on the affected phone/browser, including dragging/flicking during bombs and frenzy, rotate, pause/resume, and a two-device online round with app switching. Physical iOS/Android input, thermal behavior, separate-network/TURN relay behavior, and actual publisher inspector/ad callbacks remain unverified. The source fixes address confirmed stalls and unnecessary work; they do not establish the sole cause of Martin's reported hitch.

Current publisher quality reference reviewed: https://developers.poki.com/guide/requirements-quality. Portal access and physical-device checks cannot be replaced by a passing build or desktop emulation.
