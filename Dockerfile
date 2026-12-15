FROM node:22-alpine AS build
WORKDIR /app
COPY crew ./crew
RUN node crew/smoke.cjs
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY public ./public
COPY src ./src
ENV REACT_APP_CREW_HOME=/ REACT_APP_PUBLIC_RANKING=false GENERATE_SOURCEMAP=false
RUN npm run build

FROM nginx:stable-alpine
COPY --from=build /app/build/ /usr/share/nginx/html/learn/
COPY crew/index.html crew/hub.js crew/lessons.js crew/hub.css /usr/share/nginx/html/
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
