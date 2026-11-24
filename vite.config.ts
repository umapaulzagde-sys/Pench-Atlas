import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'inject-dev-manifest-link',
        apply: 'serve' as const,
        transformIndexHtml(html: string) {
          if (html.includes('rel="manifest"')) return html;
          return html.replace(
            '</head>',
            '  <link rel="manifest" href="/manifest.webmanifest" />\n  </head>'
          );
        },
      },
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [],
        manifest: {
          id: '/',
          name: 'Pench Flora & Grassland Field Atlas',
          short_name: 'Pench Flora',
          description: 'Nagpur Pench Tiger Reserve botanical field atlas of native grasses, forest trees, medicinal flora, and legumes. Compiled by Govind Mendhe.',
          theme_color: '#14452F',
          background_color: '#EBF3ED',
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,json}'],
          globIgnores: ['**/assets/aistudio/**'],
          maximumFileSizeToCacheInBytes: 15 * 1024 * 1024,
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/api\//],
          skipWaiting: true,
          clientsClaim: true,
          cleanupOutdatedCaches: true,
          runtimeCaching: [
            {
              urlPattern: ({url}: {url: URL}) =>
                url.origin === self.location.origin &&
                url.pathname.startsWith('/api/offline-image-proxy'),
              handler: 'CacheFirst',
              options: {
                cacheName: 'botanical-images-fallback-v1',
                matchOptions: {
                  ignoreVary: true,
                },
                expiration: {
                  maxEntries: 6000,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                  purgeOnQuotaError: false,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/(inaturalist-open-data\.s3\.amazonaws\.com|static\.inaturalist\.org|upload\.wikimedia\.org|thumb\.wikimedia\.org|commons\.wikimedia\.org|object\.jacq\.org|indiabiodiversity\.org|iiif\.rbge\.org\.uk|collections\.nmnh\.si\.edu|s3\.amazonaws\.com)\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'botanical-images-fallback-v1',
                matchOptions: {
                  ignoreVary: true,
                },
                expiration: {
                  maxEntries: 6000,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                  purgeOnQuotaError: false,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: ({url}: {url: URL}) =>
                url.origin === self.location.origin && url.pathname.startsWith('/api/'),
              handler: 'NetworkOnly',
            },
            {
              urlPattern: ({url, request}: {url: URL; request: Request}) =>
                url.origin === self.location.origin &&
                !url.pathname.startsWith('/api/') &&
                !url.pathname.startsWith('/@') &&
                !url.pathname.startsWith('/src/') &&
                !url.pathname.startsWith('/node_modules/') &&
                request.mode !== 'navigate',
              handler: 'NetworkFirst',
              options: {
                cacheName: 'app-shell-runtime-v1',
                networkTimeoutSeconds: 3,
                matchOptions: {
                  ignoreVary: true,
                },
                expiration: {
                  maxEntries: 1500,
                  maxAgeSeconds: 60 * 60 * 24 * 90,
                  purgeOnQuotaError: false,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: false,
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    preview: {
      allowedHosts: true as const,
    },
  };
});

