# --- Stage 7: same Dockerfile pattern as before ---
# The image doesn't change. The new idea lives in docker-compose.yml: where
# the database keeps its files, and why that place must outlive the container.

FROM node:18-slim

WORKDIR /app

# Copy dependency files first so Docker can cache this layer separately
# from your application code.
COPY package.json package-lock.json ./

# Reproducible install: exactly what package-lock.json says.
RUN npm ci --omit=dev

COPY main.js ./

# Documentation only — doesn't publish the port.
EXPOSE 8000

CMD [ "node", "main.js" ]
