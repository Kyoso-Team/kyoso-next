FROM oven/bun:1.4.4-slim AS build
WORKDIR /app
COPY --link package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY --link . .
RUN rm -rf .nuxt
RUN bun run build

FROM oven/bun:1.4.4-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --link --from=build /app/.output ./.output
COPY --from=build /app/server/database/migrations ./server/database/migrations
USER bun
EXPOSE 3000
CMD ["bun", ".output/server/index.mjs"]
