import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon-192.png", "icon-512.png", "maskable-512.png"],
      manifest: {
        name: "Is It Vegan?",
        short_name: "IsItVegan",
        description:
          "Scan a food ingredient list in any language and instantly see what isn't vegan.",
        theme_color: "#1f7a3f",
        background_color: "#0f1714",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        scope: "/",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "/maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // Tesseract pulls language data + wasm from a CDN. Cache it so the
        // app keeps working offline once a language has been used once —
        // important when travelling without mobile data.
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/.*\.(?:jsdelivr|unpkg)\.net\/.*/,
            handler: "CacheFirst",
            options: {
              cacheName: "tesseract-cdn",
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 90 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /\.(?:traineddata|traineddata\.gz)$/,
            handler: "CacheFirst",
            options: {
              cacheName: "tesseract-langs",
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 180 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  server: {
    port: 5173,
    host: true,
  },
});
