# Handoff

## State

- Branch: `codex/initial-architecture`
- Initial implementation commit: `4df27b2`
- Latest visual-polish commit: `653436a`
- Review: [PR #1](https://github.com/kevinatlee/SolarSystem/pull/1) (open, intentionally unmerged)
- Initial vertical slice implemented: typed body catalog including Pluto, circular and Keplerian providers, generic Earth/Moon hierarchy, deterministic clock/rotation, three visual modes, selection/details/focus, scale/orbit controls, responsive UI, tests, and Docker/nginx deployment.

## Verification

- `npm test`: 18/18 passing, including element-rate, mean-longitude phase, long-frame-gap, body-scale policy, and True Distance satellite-separation regressions
- `npm run typecheck`: passing
- `npm run build`: passing (expected Three.js bundle-size warning)
- Browser smoke test: passing for all bidirectional speed presets, direction switching, out-of-range warning, and focus action; no runtime errors
- Latest visual-polish browser automation: unavailable in the current agent session because the in-app Browser control runtime was not exposed; local development HTTP smoke returned 200. Hands-on verification remains required for lineup lighting, True Distance inner bodies, orbit display states, and angled inclination presentation.
- Production preview: root and direct `/explore/earth` navigation both returned HTTP 200
- Docker: execution not available because the host has no `docker` command; Dockerfile, Compose, nginx health endpoint, and SPA fallback were inspected but not executed

## Decisions and limitations

- AU/J2000-style ecliptic simulation data stays separate from scene scaling.
- JPL approximate elements are educational, not ephemeris-grade; Moon elements are mean approximations.
- Body radii are exaggerated outside lineup; lineup explicitly applies nonlinear radius compression. Under True Distance, the Moon retains its physical simulation vector but may receive a visualization-only minimum display separation when enlarged body radii would overlap.
- Camera focus eases to a body; persistent follow mode and high-volume instancing are future work.

## Pre-merge review corrections

- Propagate JPL mean anomaly from its supplied per-century rate, retaining period fallback for the Moon.
- Base simplified circular phase on propagated mean longitude.
- Preserve full elapsed time across long animation-frame gaps.
- Release camera control after a one-shot focus transition or immediate user interaction.
- Provide forward and reverse variants of every speed magnitude.
- Warn when the Keplerian date is outside JPL's 1800–2050 fitted interval.

## Recommended next task

Final review and hands-on interaction/container testing before squash merge. A subsequent visual milestone can add better procedural materials and camera-follow behavior without changing the simulation layer.

## Hands-on visual review polish

- Size Lineup uses neutral hemisphere/key/fill lighting so every body remains evenly legible and three-dimensional.
- Body size is an explicit presentation control; True Distance selects the compact orbit-safe policy by default while retaining readable exaggeration as an option.
- Orbit display supports Off, subdued Unified colour, and tasteful Body colours.
- Visualization-mode changes ease to appropriate camera presets; the Keplerian preset is angled over a subtle labelled J2000 ecliptic reference without changing true inclinations or exaggerating Z.
- Verification: 17 tests, strict typecheck, and production build pass; local development HTTP smoke returns 200. Focused visual browser automation remains pending due to unavailable Browser control in this session.

## Targeted True Distance satellite correction

- Compact Earth/Moon rendering now derives a minimum visual satellite separation from their rendered radii plus a small gap, consistently for the marker and orbit path.
- The Moon's `localPositionAu` remains the unmodified Keplerian parent-relative orbital result.
- Verification: 18 tests, strict typecheck, and production build pass.

## Pluto and hands-on transparency update

- Pluto is a selectable dwarf planet with a Sun-parented fixed J2000 educational orbit, rotation, label, facts, and all three visualization-mode representations.
- Pluto intentionally has no JPL fitted orbital rates; its source and period-based propagation are documented separately from the eight-planet 1800–2050 model.
- Size Lineup now places the Moon next to Earth with radius-derived clearance.
- Active Model dynamically lists the active mode's faithful geometry, readability adjustments, and JPL/Pluto data limitations.
- Verification: 20 tests, strict typecheck, and production build pass.
