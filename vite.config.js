import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  base: "/katrins-kueche/",
  build: { outDir: "docs" },
  plugins: [
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        start_url: "/katrins-kueche/",
        scope: "/katrins-kueche/",
        name: "Katrins Küche",
        short_name: "Küche",
        lang: "de",
        theme_color: "#235946",
        background_color: "#fcfaf5",
        display: "standalone",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon.svg", sizes: "any", type: "image/svg+xml" },
        ],
      },
      workbox: { globPatterns: ["**/*.{png,svg,js,css,html,woff2}"] },
    }),
  ],
});
