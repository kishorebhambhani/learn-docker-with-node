# --- Stage 9: same Dockerfile pattern as before ---
# The image doesn't change. What changes is WHERE it is stored: a private
# registry in Azure (ACR) instead of public Docker Hub.

FROM node:24-slim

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
