FROM node:22-slim

WORKDIR /app

COPY package.json package-lock.json* bun.lock* ./
RUN npm install --no-audit --no-fund

COPY . .

ENV NODE_ENV=production
RUN npm run build

ENV PORT=8080
EXPOSE 8080

CMD ["npm", "start"]
