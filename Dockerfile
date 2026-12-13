FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
ARG BUILD_VERSION=1.0.0
ENV APP_VERSION=${BUILD_VERSION}
EXPOSE 3000
CMD ["npm", "start"]