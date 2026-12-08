import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    base: './',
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
        includeAssets: [
          'favicon.ico',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-192x192.png',
          'pwa-maskable-512x512.png'
        ],
        manifest: {
          id: '/',
          name: 'Flora and Grassland (Pench)',
          short_name: 'Flora and Grassland (Pench)',
          description: 'Independent educational botanical field atlas for studying native grasses, forest trees, medicinal flora, legumes, and grassland habitats of the Pench & Vidarbha region. Not an official government app.',
          lang: 'mr',
          dir: 'ltr',
          theme_color: '#0B3B24',
          background_color: '#071D12',
          display: 'standalone',
          display_override: ['standalone', 'minimal-ui'],
          orientation: 'portrait',
          start_url: '/',
          scope: '/',
          categories: ['education', 'books', 'reference', 'utilities'],
          prefer_related_applications: false,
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
              src: '/pwa-maskable-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'maskable',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
          shortcuts: [
            {
              name: 'Native Grasses',
              short_name: 'Grasses',
              description: 'Browse Pench native forage grasses and seed harvest guide',
              url: '/?category=grass',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Forest Trees',
              short_name: 'Trees',
              description: 'Browse Vidarbha & Pench native forest trees',
              url: '/?category=tree',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
            },
            {
              name: 'Field Identification Key',
              short_name: 'Identify',
              description: 'Open dichotomous field key and morphology guide',
              url: '/?tab=identify',
              icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
            },
          ],
          screenshots: [
            {
              src: '/screenshots/mobile-home.png',
              sizes: '540x960',
              type: 'image/png',
              form_factor: 'narrow',
              label: 'Flora and Grassland (Pench) Mobile Home',
            },
            {
              src: '/screenshots/mobile-detail.png',
              sizes: '540x960',
              type: 'image/png',
              form_factor: 'narrow',
              label: 'Species Field Card, Visual ID Key & Study Bookmarks',
            },
            {
              src: '/screenshots/wide-atlas.png',
              sizes: '1280x720',
              type: 'image/png',
              form_factor: 'wide',
              label: 'Flora and Grassland (Pench) Overview',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,json}'],
          globIgnores: ['**/assets/aistudio/**'],
          maximumFileSizeToCacheInBytes: 15 * 1024 * 1024,
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/api\//, /^\/\.well-known\//, /^\/privacy-policy/, /^\/app-ads\.txt$/],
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
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'lucide-react',
        'minisearch',
        'qrcode',
        'jspdf',
        'motion/react',
        'firebase/app',
        'firebase/auth',
        'firebase/firestore',
      ],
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

