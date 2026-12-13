FROM node:20-alpine

WORKDIR /app

COPY public/package*.json ./
RUN npm install

COPY public/server.js ./
COPY public/index.html ./public/

ARG APP_VERSION=v1.0.0
ENV APP_VERSION=${APP_VERSION}

EXPOSE 3000

CMD ["npm", "start"]
