# SolarSystem agent guide

SolarSystem is a client-only React, TypeScript, Vite, and React Three Fiber educational orbital explorer.

## Durable architecture rules

- Physical and simulated positions use AU in a J2000-style ecliptic frame. Rendering scale never belongs in astronomy data or orbit providers.
- The simulated UTC timestamp is the source of truth. Derive orbit and rotation state from it; do not accumulate per-frame body movement.
- Keep astronomical math deterministic, testable, and independent from React and Three.js.
- Address bodies by stable IDs and resolve parent/child orbits through the generic hierarchy.
- Keep authoritative/scientific data separate from visual metadata and document data sources.
- Treat the Keplerian model as educational approximation, not an authoritative ephemeris.

## Commands

- `npm run dev` — Vite development server
- `npm test` — unit test suite
- `npm run typecheck` — strict TypeScript check
- `npm run build` — production build
- `docker compose up --build` — production container at port 8080

Use explicit TypeScript types, avoid `any`, add math tests with new orbital behavior, and update `docs/HANDOFF.md` after substantial work.
