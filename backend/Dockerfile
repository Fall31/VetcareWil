FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

COPY server.js start-mock.js container.js ./
COPY src ./src
COPY usecases ./usecases

USER node
EXPOSE 3001
CMD ["node", "server.js"]
