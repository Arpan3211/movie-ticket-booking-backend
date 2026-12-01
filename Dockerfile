FROM node:24-bookworm-slim AS deps
WORKDIR /app
COPY package*.json ./
# --ignore-scripts: skips the husky "prepare" hook (a devDependency)
RUN npm ci --omit=dev --ignore-scripts

FROM node:24-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package*.json ./
COPY src ./src
USER node
EXPOSE 5000
CMD ["node", "src/server.js"]
