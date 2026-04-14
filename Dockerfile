# ── Stage 1: Use official lightweight Node.js image ──────────────────────────
FROM node:18-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy package files first (Docker caches this layer — speeds up rebuilds)
COPY package*.json ./

# Install only production dependencies
RUN npm install --production

# Copy the rest of the source code
COPY . .

# Tell Docker this container listens on port 3000
EXPOSE 3000

# Command to start the app
CMD ["node", "src/app.js"]
