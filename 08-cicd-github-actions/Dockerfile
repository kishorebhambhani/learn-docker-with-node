# --- Stage 8: same Dockerfile pattern as before ---
# The image doesn't change. The new idea lives OUTSIDE this folder, in
# .github/workflows/08-docker-publish.yml: a robot (GitHub Actions) runs
# these same build and push steps for you on every commit.

FROM node:24-slim

WORKDIR /app

# Copy dependency files first so Docker can cache this layer separately
# from your application code.
COPY package.json package-lock.json ./

# Reproducible install: exactly what package-lock.json says. This matters
# even more in CI, where nobody is watching the build run.
RUN npm ci --omit=dev

COPY main.js ./

# Documentation only — doesn't publish the port.
EXPOSE 8000

CMD [ "node", "main.js" ]
