import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Use unoptimized images for simpler deployment
  images: {
    unoptimized: true,
  },

  // Turbopack configuration (Next.js 16 default bundler)
  turbopack: {
    // Resolve aliases for Node.js modules in browser context
    // These are used by WASM packages that have conditional Node.js code
    resolveAlias: {
      fs: { browser: './src/lib/polyfills/empty.js' },
      path: { browser: './src/lib/polyfills/empty.js' },
    },
  },

  // Server external packages - don't bundle these on the server
  serverExternalPackages: ['@mintplex-labs/piper-tts-web'],

  // Note: Static export (output: 'export') is NOT used because:
  // 1. We have dynamic routes (/reader/[id]) that can't be pre-rendered
  // 2. We need API routes for authentication, payments, etc.
  //
  // For mobile apps:
  // - Development: Capacitor connects to localhost:3000
  // - Production: Capacitor connects to hosted biblesvoice.com
  // - Offline features (Bible reading, TTS) work via IndexedDB storage
};

export default nextConfig;
