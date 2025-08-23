import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react({
      // Optimize JSX runtime
      jsxRuntime: 'automatic',
    }),
  ],
  build: {
    outDir: "dist",
    sourcemap: process.env.NODE_ENV === 'development',
    // Enable build optimizations
    target: 'es2022',
    minify: 'esbuild',
    // Chunk size optimization
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        // Manual chunking for better caching
        manualChunks: {
          // Vendor chunks
          'vendor-react': ['react', 'react-dom'],
          'vendor-chart': ['chart.js', 'react-chartjs-2'],
          'vendor-utils': ['dom-to-image', 'html2canvas'],
        },
        // Optimize chunk naming for better caching
        chunkFileNames: 'js/[name]-[hash].js',
        entryFileNames: 'js/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          const extType = assetInfo.name?.split('.').pop();
          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(extType ?? '')) {
            return 'images/[name]-[hash][extname]';
          }
          if (/css/i.test(extType ?? '')) {
            return 'css/[name]-[hash][extname]';
          }
          return 'assets/[name]-[hash][extname]';
        },
      },
    },
    // Enable CSS code splitting
    cssCodeSplit: true,
    // Optimize asset inline threshold
    assetsInlineLimit: 4096,
  },
  server: {
    port: 3000,
    // Enable HMR optimizations
    hmr: {
      overlay: true,
    },
    // Optimize development server
    fs: {
      strict: false,
    },
  },
  // Development optimizations
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'chart.js',
      'react-chartjs-2',
      'dom-to-image',
      'html2canvas',
      '@finos/perspective',
      '@finos/perspective-viewer',
      '@finos/perspective-viewer-d3fc',
    ],
    exclude: ['@vitejs/plugin-react'],
    // Handle top-level await in perspective packages
    esbuildOptions: {
      target: 'es2022',
      supported: {
        'top-level-await': true
      },
    },
  },
  // Enable esbuild optimizations
  esbuild: {
    target: 'es2022',
    // Remove console.logs in production
    drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : [],
    // Support top-level await for perspective packages
    supported: {
      'top-level-await': true
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    // Test performance optimizations
    pool: 'threads',
    poolOptions: {
      threads: {
        singleThread: true,
      },
    },
    // Enable coverage with optimizations
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.test.{ts,tsx}',
        '**/*.spec.{ts,tsx}',
      ],
    },
  },
});
