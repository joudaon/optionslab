# Running OptionsLab with Docker

This guide explains how to build and run the application using Docker only. **You do not need to install Node.js or npm** on your machine.

## Requirements

- Docker Engine or Docker Desktop
- Docker Compose (included with Docker Desktop and modern Docker Engine versions)

You can verify them with:

```bash
docker --version
docker compose version
```

## Quick start

From the project root, run:

```bash
docker compose up -d --build
```

This command:

1. Builds the image in a Node.js stage.
2. Compiles the application.
3. Copies only the static files into a lightweight nginx image.
4. Starts the container in the background.

When it finishes, open:

**<http://localhost:8080>**

## Common commands

```bash
# Check container status
docker compose ps

# Follow the logs in real time
docker compose logs -f

# Stop and remove the container
docker compose down

# Rebuild after changing the code
docker compose up -d --build

# Full rebuild without using the cache
docker compose build --no-cache && docker compose up -d
```

## Run without Docker Compose

If you prefer to use Docker directly:

```bash
# Build the image
docker build -t optionslab .

# Run the container
docker run --rm -p 8080:80 optionslab
```

Then open **<http://localhost:8080>**.

## Change the port

By default the app is published on port `8080`. To use another port, for example `3000`, edit `docker-compose.yml`:

```yaml
ports:
  - "3000:80"
```

Then start the container again:

```bash
docker compose up -d
```

The app will be available at **<http://localhost:3000>**.

## How the image is built

The `Dockerfile` uses a multi-stage build:

| Stage | Image | Purpose |
| --- | --- | --- |
| Build | `node:22-alpine` | Installs dependencies and compiles the app. |
| Runtime | `nginx:1.27-alpine-slim` | Serves only the compiled static files. |

The final image is around **12 MB** and does not include Node.js, npm or `node_modules`.

## Troubleshooting

### Port 8080 is already in use

Change the port in `docker-compose.yml` as shown above, or free the port:

```bash
docker compose down
```

### The container does not start or is unhealthy

Check the logs:

```bash
docker compose logs
```

Then try a clean rebuild:

```bash
docker compose build --no-cache
docker compose up -d
```

### I also want to remove the local image

```bash
docker compose down --rmi local
```
