FROM node:22-alpine AS build
WORKDIR /app
COPY crew ./crew
RUN node crew/smoke.cjs && node --test crew/cloud.test.cjs
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY public ./public
COPY src ./src
ENV REACT_APP_CREW_HOME=/ REACT_APP_PUBLIC_RANKING=false GENERATE_SOURCEMAP=false
RUN npm run build

FROM node:22-alpine
WORKDIR /srv
RUN mkdir -p /data && chown node:node /data
COPY --from=build /app/build/ /srv/web/learn/
COPY crew/index.html crew/hub.js crew/lessons.js crew/cloud.js crew/hub.css /srv/web/
COPY crew/server.cjs /srv/
EXPOSE 80
HEALTHCHECK --interval=15s --timeout=5s CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
CMD ["node","server.cjs"]
