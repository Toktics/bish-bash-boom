# Bish Bash Boom current status

30 November 2026 — preflight fixes deployed and verified at https://toktics.github.io/bish-bash-boom/. Release source `42afc08d1e40656e66af8e3a0e62b583cbaa3c63`; Pages run `46441659746` passed. All 55 live files match the verified packaged demo byte for byte (`preflight-2026-11-30/live-verification.json`). See [current preflight](preflight-2026-11-30/PREFLIGHT.md). 21 tests and full paced 2–4 human WebRTC rounds pass; all three ZIPs rebuilt and verified. Mobile hitch source fixes are implemented, but the affected physical phone has not been retested. No publisher submission made.

## Historical release evidence — superseded by current preflight

30 November 2026 — multiplayer submission demo deployed and verified at https://toktics.github.io/bish-bash-boom/. Release source is `6a1164b68c5f34e36dff9163cff973baa4feb279`; deployment run `46369576508` passed its build, 13 tests and deployment. All 55 live files match the packaged demo byte for byte; evidence is in `audit-2026-11-30/fix-live-verification.json`. Martin's current goal is publisher submission; portal account configuration is deferred until acceptance.

## Multiplayer behavior

The demo uses real Netlib WebRTC connections with hosted signaling. It needs internet access, but no Poki account or platform SDK. One to four humans can play. Three people leave one bot; a departing guest's seat returns to a bot. The peer host simulates the shared round.

Room codes are normalized to uppercase. Public matchmaking filters compatible protocol versions, and an invite to an old build asks the host to reload. Ongoing and full rooms return explicit errors. Host selection comes from Netlib, and messages require validated types, ranges and the correct sender and round.

Rematch returns the whole group to the same lobby with the same seats. Any player can request it; the host starts the next round. When the host switches away, all players see a shared pause. Returning resumes the round. An interrupted connection shows a waiting message and eventually returns players home; a host leaving an active round ends it clearly rather than attempting to reconstruct authoritative state from visual snapshots. Lobby leadership can transfer.

## Submission artifacts

- `bish-bash-boom-submission.zip`: public demo without portal SDKs or ad controls. Use this and the GitHub Pages link for the current initial pitch.
- `bish-bash-boom-poki.zip`: Poki SDK variant, prepared for future portal testing.
- `bish-bash-boom-crazygames.zip`: CrazyGames SDK variant, prepared for future portal testing.

Run `npm run package` to build and verify all three archives. Each ZIP has `index.html` at its root. The script verifies every archived file against its build before replacing the ZIP. Build outputs and ZIPs are ignored by Git. Artifact hashes are recorded in `audit-2026-11-30/fix-artifacts.jsonl`.

The default build and existing Pages workflow publish the public demo. `npm run build:poki` and `npm run build:crazygames` select SDK loading and initialization, lifecycle, invite and ad hooks. Missing SDKs never block basic gameplay and never grant ad rewards. Production builds exclude the development preview module and ignore `?preview=1` unlocks.

Netlib is already the multiplayer transport; accepting a publisher does not require adding multiplayer from scratch. During onboarding, confirm the publisher's assigned game ID and set `VITE_NETLIB_GAME_ID`, allowed network origins, platform invite flow and real ad behavior. CrazyGames account usernames and full Friends landing-page eligibility remain onboarding work; the SDK build is not a claim of platform certification.

## Verification

- `npm test`: 13 passing tests, including 60 complete simulated rounds, packet validation, ownership, three-human bot fill and takeover, rematch, pause, keyboard/modal input, canceled touch, unavailable ads, SDK initialization and loading events.
- Real WebRTC test: three peers joined using upper/lowercase codes, shared snapshots and guest input, paused/resumed, received one result each, rematched in the same room, accepted a fourth player, rejected a fifth and a late join, and recovered from host exit. Public discovery also joined compatible builds. Saved evidence: `audit-2026-11-30/fix-network-results.json`.
- Native Chrome UI: three-player lobby with the fourth seat labeled BOT; shared pause overlay and resume; podiums; guest-requested rematch retaining room `JJME` and all three seats; Escape pause/resume; blocked keyboard input while paused; no ad reward controls in the demo.
- Chrome viewport emulation: multiplayer lobby fully visible at 640×360 and 360×640, including Start. This is layout emulation, not a physical phone test.
- Demo, Poki and CrazyGames builds pass TypeScript and Vite. Vite retains a large-chunk advisory. Chrome also reports existing Three.js environment-blur warnings and Netlib's deprecated unload-listener policy warning. Explicit pagehide cleanup is present; these diagnostics are not claimed as a clean console.

The optional real WebRTC check is `NODE_ENV=test BBB_WRTC_MODULE=/path/to/@roamhq/wrtc/lib/index.js node tests/live-network.mjs`. Native wrtc was installed into `/tmp/bbb-network-tools`, outside project dependencies. Test mode enables the library's native SDP compatibility path while the harness explicitly uses the real hosted signaling URL. It validates real channels on this computer, not mobile browsers across different networks or TURN relay fallback.

Remaining device/platform checks: physical iOS/Android touch and suspension, separate-network/relay behavior, real portal inspector event logs and real ad callbacks. They require the relevant devices or publisher access and do not prevent demonstrating the online concept now.
