# Product overview

SolarSystem makes the scale and motion of our planetary system approachable through multiple explicit visual interpretations. Its simulation truth remains independent from how a view transforms distance and body size.

## Current scope

- Sun, eight planets, Pluto, and Earth's Moon
- current-time initialization and arbitrary UTC date/time selection
- play, pause, forward, reverse, speed presets, and reset to now
- selectable bodies, educational facts, coordinates, and camera focus
- simplified circular overview with compressed distances
- body-size lineup with intentionally compressed Sun scale
- 3D educational Keplerian view with ellipse shape and orbital orientation
- Docker/nginx self-hosting

## Visualization terminology

- **Simplified Solar System:** circular, coplanar, visibly enlarged bodies; approximate phase positions.
- **Planet lineup:** side-by-side size comparison; orbital distance is irrelevant and radii use an explicitly nonlinear compression to keep the full range readable.
- **Educational Keplerian model:** deterministic two-body approximation using J2000-style orbital elements. It is not a JPL Horizons/DE/SPICE ephemeris.
- **True distance:** preserves orbital-distance ratios while still exaggerating body radii.
- **Compressed distance:** applies a display-only nonlinear transform so outer planets remain explorable.

## Future scope

Additional moons and minor-body categories, category filtering, camera following, improved body materials, runtime configuration when actually needed, and a replaceable high-accuracy ephemeris provider. Accounts, a backend, n-body physics, SPICE integration, and large catalogs are non-goals for this milestone.
