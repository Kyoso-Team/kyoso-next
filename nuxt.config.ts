import tailwindcss from "@tailwindcss/vite";
// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  future: {
    compatibilityVersion: 5,
  },
  imports: {
    presets: [
      {
        from: "cn",
        imports: ["cn"],
      },
    ],
  },
  nitro: {
    preset: "bun",
  },
  nitroLegacy: false,
  experimental: {
    typedPages: true,
    strictRouteTypes: true,
  },
  typescript: {
    nodeTsConfig: {
      compilerOptions: {
        module: "preserve",
        moduleResolution: "bundler",
      },
    },
    shim: true,
  },
  routeRules: {
    "/tournaments/:slug/**": {
      appLayout: "tournament",
    },
    "/tournaments/:slug/staff/**": {
      appLayout: "staff",
    },
  },
  modules: [
    "@nuxt/fonts",
    "shadcn-nuxt",
    "@nuxtjs/color-mode",
    "evlog/nuxt",
    "@nuxt/icon",
    "@nuxt/image",
    "@comark/vue",
    "@pinia/colada-nuxt",
    "@pinia/nuxt",
    "@nuxtjs/better-auth",
    "@vue-dnd-kit/nuxt",
  ],
  evlog: {
    env: {
      service: "kyoso",
    },
    routes: {
      "/api/**": { service: "kyoso-api" },
    },
    exclude: ["/api/_nuxt_icon/**", "/_nuxt/**", "/api/session"],
  },
  $production: {
    evlog: {
      console: false,
      sampling: {
        rates: { info: 10, warn: 50, debug: 0 },
        keep: [{ duration: 1000 }, { status: 400 }],
      },
    },
  },
  css: ["~/assets/css/tailwind.css"],
  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      exclude: ["rosu-pp-js"],
    },
  },
  runtimeConfig: {
    public: {
      frontendUrl: process.env.FRONTEND_URL,
      osu: {
        clientId: process.env.OSU_CLIENT_ID,
        redirectUri: process.env.OSU_REDIRECT_URI,
      },
      discord: {
        clientId: process.env.DISCORD_CLIENT_ID,
        redirectUri: process.env.DISCORD_REDIRECT_URI,
      },
    },
    ownerOsuUserId: process.env.OWNER_OSU_USER_ID,
    database: {
      url: process.env.DATABASE_URL,
    },
    osuClientSecret: process.env.OSU_CLIENT_SECRET,
    discordClientSecret: process.env.DISCORD_CLIENT_SECRET,
    redis: {
      url: "redis://localhost:6379",
    },
    s3: {
      accessKey: process.env.S3_ACCESS_KEY,
      secretKey: process.env.S3_SECRET_KEY,
      endpointUrl: process.env.S3_ENDPOINT_URL,
      assetUrl: process.env.S3_ASSET_URL,
      region: process.env.S3_REGION,
      bucket: "assets",
    },
  },
  shadcn: {
    componentDir: "./app/components/ui",
    prefix: "",
  },
});
