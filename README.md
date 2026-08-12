# SolarSystem

An interactive, browser-based 3D Solar System explorer. The initial milestone includes the Sun, eight planets, Pluto, Earth's Moon, deterministic time controls, selection, camera focus, and three complementary views.

The 3D view is an **educational Keplerian model**, not an authoritative ephemeris. See [project scope](docs/PROJECT.md) and [architecture](docs/ARCHITECTURE.md).

## Local development

Requires Node.js 24 or a current supported Node.js release.

```bash
npm ci
npm run dev
```

Vite prints the local development URL. Run verification with:

```bash
npm test
npm run typecheck
npm run build
npm run preview
```

## Docker

The production image uses a Node build stage and serves only the compiled static app from nginx on HTTP port `8080`.

```bash
docker build -t solarsystem:local .
docker run --name solarsystem -p 8080:8080 -d solarsystem:local
```

Open `http://localhost:8080`. Confirm health with `curl http://localhost:8080/healthz`, then remove the container with:

```bash
docker stop solarsystem
docker rm solarsystem
```

Alternatively, `docker compose up --build -d` starts the same stateless service with its restart policy and health check; `docker compose down` stops it.

### Unraid

Install the image as a normal Docker container and map host port `8080` (or another available host port) to container TCP port `8080`. It needs no volume, database, privileged mode, host networking, or special capabilities.

### Cloudflare Tunnel

Keep the tunnel outside this repository. Point the public hostname's tunnel service at the container's local HTTP endpoint, such as `http://<container-or-host>:8080`. TLS termination and credentials remain with Cloudflare infrastructure.

The Dockerfile is compatible with future publication as `ghcr.io/kevinatlee/solarsystem`; registry automation is intentionally deferred.
