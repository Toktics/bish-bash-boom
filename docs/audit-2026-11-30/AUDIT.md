# Bish Bash Boom submission audit

Historical audit of the original build. For the current fixes, checks and submission instructions, read [the current status](../STATUS.md). The assessment below describes the pre-fix artifact.

## Current assessment

30 November 2026: hold the current build for fixes before submitting it as a finished multiplayer game. Friend joins fail, a hidden host tab freezes the match, and rematching separates the group. The visual presentation and compact delivery are promising. This audit changed documentation only; no game source, deployment or submission artifact was changed.

Poki is the first target. A later CrazyGames release depends on the publishing arrangement: [Poki currently asks for web exclusivity](https://developers.poki.com/guide/working-with-poki). Discuss that plan with Poki before committing to a release on both portals.

## Verified project and artifact

- Project: `/Users/kingm/Desktop/martinkingauthor/boing-ball-brawl`.
- Repository: `https://github.com/Toktics/bish-bash-boom`, current source `0a8c2d8` at final verification. Live interaction testing began on `ea853a0`. The intervening commit changes only three Blue pit colour constants; the affected networking, input and SDK code is unchanged.
- Live build: `https://toktics.github.io/bish-bash-boom/`.
- Latest deployment workflow observed: successful run `46365622872`.
- Submission ZIP: `bish-bash-boom-poki.zip`, 2,201,730 bytes compressed; 2,783,415 bytes of contents across 56 ZIP entries.
- ZIP SHA256: `3a4a7e170064253b6b43af05d88faa7b412dc966e38ad9836b05d94326392a46`.
- Every ZIP file matched `dist`. A fresh production build in `/tmp/bish-bash-boom-audit-final-2026-11-30` also matched `dist`. The live HTML, JavaScript and CSS matched their local counterparts byte for byte. Live image and audio bytes were not individually compared.

## Findings to fix first

### 1 Friend invites and room codes fail

**High priority, reproduced live and isolated against the signaling service.** `src/game/net.ts:234` lowercases every supplied code. The service generates uppercase codes and compares them case-sensitively. The copy-invite handler also lowercases the code at `src/main.ts:640`.

Live room `NTG6` remained open in the host tab. Both `?room=ntg6` and manually entering `NTG6` produced the bot fallback. Public matchmaking subsequently joined that same room and displayed two players. In a separate temporary private test room, `join('5nyw')` returned `lobby-not-found`; `join('5NYW')` returned the room with two peers. Those temporary test connections were closed.

Preserve the service's canonical code and normalize manual input appropriately. Verify copied links, direct URL entry, manual code entry, missing rooms and full rooms using separate sessions. The generic error is also avoidable: the library rejects with a structured object, while the catch block only extracts messages from `Error` instances.

### 2 Hiding the host tab freezes everyone

**High priority, reproduced with two live Chrome tabs.** The guest timer remained at 45 while the host tab was hidden; returning to the host resumed progression at 44. Simulation and outgoing snapshots both run inside `requestAnimationFrame` (`src/main.ts:1876–1906`). There is no multiplayer visibility recovery strategy, and the frame delta is capped at 50 ms.

Choose an explicit host interruption policy, with a visible guest message and recovery or migration. A simple interval alone will not guarantee operation when a mobile browser suspends a page. Test app switching, screen lock, host disconnection and reconnection on real devices.

### 3 Rematch separates friends

**High priority, reproduced after a full two-player round.** The guest's REMATCH button moved it from `NTG6` into `3VF2`, alone with bots; the host stayed on the old podium. `src/main.ts:695–700` disconnects before opening fresh public matchmaking.

Keep the same room and group through the podium and next round, with host start or a ready mechanism. This also addresses the [CrazyGames requirement that round-based friend groups continue together](https://docs.crazygames.com/requirements/multiplayer/).

### 4 Network messages lack authority and shape checks

**High priority, reproduced through local callback probes.** `src/game/net.ts:349–382` accepts snapshots and events from any peer on a non-host client. Roster and start messages can also replace the remembered host with their sender. Parsing JSON and casting it to a TypeScript type performs no runtime validation.

The probe accepted a snapshot from `other-client` while the expected host was `real-host`. A JSON `null` message threw when reading `msg.t`. `launchBall(..., 99)` threw while reading an invalid destination's position; the host passes peer-supplied destinations directly to that method. These are local reproductions, not attacks sent into live rooms.

Accept authoritative messages only from the current elected host. Validate message type, phase, array lengths, finite numbers, seat range, ball identity and destination before applying them. Network-controlled popup text eventually reaches `innerHTML`, so render it as text or sanitize an explicitly limited format. Browser script execution through that path was not tested.

### 5 Late joining has no complete in-progress flow

**Source finding; live reproduction deferred because direct joins are broken.** Starting a match changes only `public:false` (`src/game/net.ts:398`). The connection handler assigns seats only while status is `lobby` (`src/game/net.ts:291–294`). There is no ongoing-match rejection or spectator initialization for a direct-code arrival, and no match-start replay for a reconnecting peer.

After fixing codes, verify the service's private-room behavior. Explicitly reject a started/full room with a clear message, or initialize a spectator. Test an invite opened just before and just after START MATCH.

## Poki integration corrections

The build includes Poki SDK v2, guarded storage access, deduplicated start/stop calls and ad audio muting. Fonts and art are bundled. These are useful foundations.

- `src/game/sdk.ts:161–162` grants a rewarded claim when neither SDK exists. The local probe returned `true` with an empty `window`. Restrict simulated rewards to a development build and return failure in production when no ad completed. Poki's [requirements](https://developers.poki.com/guide/requirements-quality) prohibit rewards for blocked ads and require a clean release build.
- `?preview=1` ships an unlock-all mode and live style toolbar (`src/game/meta.ts:229–236`, `src/main.ts:179`). Remove these from the submission build or compile them behind a development flag.
- Opening solo settings pauses simulation, but the global keyboard handler checks only `sim.isPlayable()` and stun state (`src/render/input.ts:56`). It does not check the application's pause flag. Gate input on pause/modal state. Live Escape did not open a pause menu; it only closes an already open settings panel. Verify desktop pause and resume with the correct SDK events.
- Online settings leave the SDK gameplay event active even while the settings panel covers play. Review this against interruption reporting in the [Poki SDK requirements](https://developers.poki.com/guide/requirements-quality).
- Commercial breaks are gated to every second replay and occur before fresh multiplayer matchmaking (`src/main.ts:687–700`). Remove game-owned frequency gating and place the opportunity at the appropriate return to play, following the [Poki ad guidance](https://developers.poki.com/guide/requirements-quality).
- The networking game ID is hardcoded and its comment says to replace it with the assigned production ID (`src/game/net.ts:4–8`). Hosted networking worked during this audit; that does not verify ownership or the production ID in Poki's dashboard. Confirm the assigned ID and permitted network origins before release. [Poki's external resources policy](https://developers.poki.com/guide/external-resources-policy) describes approval for external services.

## CrazyGames work for a later release

The comment describing the adapter as ready for CrazyGames overstates its current implementation. `index.html` loads only Poki's SDK, and `PlatformSDK.init()` initializes only Poki. The [current CrazyGames HTML5 integration](https://docs.crazygames.com/sdk/intro/) requires loading SDK v3 and awaiting its initialization.

The current code has some optional CrazyGames calls, but no room status updates, instant-multiplayer handling, account username integration or platform invite-parameter read. `getRoomParam()` checks Poki and the page query only. The settings listener uses `addSettingsChangeListener`; reconcile this with the current [Game API](https://docs.crazygames.com/sdk/game/). Make a separate platform build with the correct SDK and validate ad success, cancellation and error paths.

For eligibility for the dedicated multiplayer landing page, implement the platform's room/invite flow, instant multiplayer, recognizable CrazyGames usernames and group continuity. These are [CrazyGames multiplayer requirements](https://docs.crazygames.com/requirements/multiplayer/), not a claim that every Basic Launch needs the complete Friends integration. Poki's [Netlib documentation](https://developers.poki.com/guide/netlib) says the game need not be on Poki to use the library; its presence alone does not require replacing the transport for CrazyGames.

## Presentation and playability

The logo, two illustrated mode cards, large arena targets and expressive mascot reactions give the game a coherent arcade identity. Public matchmaking filled unused seats with clearly labeled bots. Both live players reached the podium, saw their own YOU marker and received different local reward summaries appropriate to their ranks.

The first-session goal needs careful fresh-player testing: identify your pit, explain matching a ball to its destination color, and distinguish that rule from clearing bombs. Add a compact desktop control hint; arrow/WASD assistance exists in code but is not explained on the home screen. Do not infer difficulty or retention from this audit's largely unattended round. One play session is insufficient to judge balancing.

The production build passed TypeScript and Vite. Vite reported a 666.52 kB JavaScript chunk (175.37 kB gzip); the whole ZIP is about 2.2 MB. This is encouraging for delivery, but no slow-network loading or low-end phone frame-rate measurement was made.

## Verification and remaining release checks

Observed: live desktop boot, solo entry, settings and return home; room creation; failed invite and manual joins; successful public two-peer matchmaking; shared match progression; hidden-host freeze and resume; both podiums; group separation on rematch. Only audit-created tabs were closed. Existing browser tabs and stored preferences were preserved; normal test gameplay produced local coin/progress changes.

Automated: 60 rounds across the three twists completed with four finite ranking scores and exactly one match-end event each. These tests use bots and a simple synthetic player, not actual network peers. Reproduce with `node docs/audit-2026-11-30/probes.mjs`; outputs are in `probe-results.jsonl`. The separate live code-case probe used two temporary signaling clients with WebRTC peer creation suppressed, isolating room lookup from peer connectivity.

Before release, verify the exact revised ZIP in Poki Inspector: fresh-player tutorial, 640×360 and larger 16:9 embeds, portrait and landscape phone layouts, tablet controls, storage denied/incognito, SDK/ad blocking, real rewarded and commercial callbacks, parent-page scrolling, two to four players across different networks, host exit, guest exit, full/started rooms, retry and same-group rematch. Real iOS/Android touch play, TURN fallback, latency/loss tolerance, console cleanliness and platform event logs remain unverified. Existing Inspector and submission tabs were visible, but this audit did not inspect their contents or submit anything.

Fix and verify room codes first, then host interruption and group continuity, then message validation and platform integration. Build a new ZIP only from those verified release inputs.
