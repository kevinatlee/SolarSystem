# Handoff

## State

- Branch: `codex/initial-architecture`
- Implementation commit: `4df27b2`
- Review: [PR #1](https://github.com/kevinatlee/SolarSystem/pull/1) (open, intentionally unmerged)
- Initial vertical slice implemented: typed body catalog, circular and Keplerian providers, generic Earth/Moon hierarchy, deterministic clock/rotation, three visual modes, selection/details/focus, scale/orbit controls, responsive UI, tests, and Docker/nginx deployment.

## Verification

- `npm test`: 12/12 passing
- `npm run typecheck`: passing
- `npm run build`: passing (expected Three.js bundle-size warning)
- Browser smoke test: passing for body render, mode switch, selection, details, pause, and reverse speed; no runtime errors
- Production preview: root and direct `/explore/earth` navigation both returned HTTP 200
- Docker: execution not available because the host has no `docker` command; Dockerfile, Compose, nginx health endpoint, and SPA fallback were inspected but not executed

## Decisions and limitations

- AU/J2000-style ecliptic simulation data stays separate from scene scaling.
- JPL approximate elements are educational, not ephemeris-grade; Moon elements are mean approximations.
- Body radii are exaggerated outside lineup; lineup explicitly applies nonlinear radius compression. Moon orbital display radius is enlarged.
- Camera focus eases to a body; persistent follow mode and high-volume instancing are future work.

## Recommended next task

Architecture/code review and hands-on interaction testing, followed by targeted fixes before squash merge. A subsequent visual milestone can add better procedural materials and camera-follow behavior without changing the simulation layer.
