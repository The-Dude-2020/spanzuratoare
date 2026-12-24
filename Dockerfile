FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY server.js ./
COPY server ./server
COPY public ./public
USER node
EXPOSE 3030
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --start-interval=1s \
  CMD wget -q -O /dev/null http://127.0.0.1:3030/api/health || exit 1
CMD ["node", "server.js"]
