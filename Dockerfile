FROM --platform=$BUILDPLATFORM node:26-alpine AS build
WORKDIR /war
ADD https://raw.githubusercontent.com/tailscale/tailscale/main/LICENSE licenses/tailscale.txt
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY . .
RUN npm run build && mv dist/licenses.md licenses/screens.md
RUN cp node_modules/@fontsource-variable/archivo/LICENSE licenses/archivo.txt && chmod -R a+rX licenses
RUN npm prune --omit=dev --ignore-scripts --no-audit --no-fund
RUN rm -r src/presentation/web && mkdir empty

FROM tailscale/tailscale:stable AS tailscale

FROM node:26-alpine
LABEL org.opencontainers.image.title="War" \
      org.opencontainers.image.source="https://github.com/lordjoaosouza/war"
ENV NODE_ENV=production \
    WAR_HOST=0.0.0.0 \
    WAR_DATA_FILE=/data/room.json \
    WAR_TAILSCALE_DIRECTORY=/data/tailscale
COPY --from=tailscale /usr/local/bin/tailscale /usr/local/bin/tailscaled /usr/local/bin/
COPY --from=build --chown=node:node /war/empty /data
COPY --from=build --chown=node:node /war/empty /run/tailscale
WORKDIR /war
COPY --from=build /war/licenses ./licenses
COPY --from=build /war/package.json ./
COPY --from=build /war/node_modules ./node_modules
COPY --from=build /war/dist ./dist
COPY --from=build /war/src ./src
USER node
EXPOSE 4200
ENTRYPOINT ["node", "src/main/server.ts"]
