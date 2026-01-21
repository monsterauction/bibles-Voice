import type { CapacitorConfig } from '@capacitor/cli';

// Production URL for the hosted web app
const PRODUCTION_URL = 'https://biblesvoice.com';
// Development URL for local testing
const DEV_URL = 'http://localhost:3000';

// Check environment
const isDev = process.env.NODE_ENV === 'development' || process.env.CAPACITOR_DEV === 'true';

const config: CapacitorConfig = {
  appId: 'com.biblesvoice.app',
  appName: 'BiblesVoice',
  // We use server mode (not static files) because:
  // 1. Dynamic routes need server rendering
  // 2. API routes for auth/payments
  // 3. Offline reading still works via IndexedDB
  webDir: 'dist', // Placeholder - not used in server mode
  server: {
    // Connect to the appropriate server based on environment
    url: isDev ? DEV_URL : PRODUCTION_URL,
    // Allow cleartext (HTTP) only in development
    cleartext: isDev,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#2a1810',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#2a1810',
    },
  },
  android: {
    buildOptions: {
      keystorePath: undefined,
      keystorePassword: undefined,
      keystoreAlias: undefined,
      keystoreAliasPassword: undefined,
      releaseType: 'APK',
    },
    // Allow mixed content in dev for localhost
    allowMixedContent: isDev,
  },
  ios: {
    scheme: 'BiblesVoice',
    contentInset: 'automatic',
  },
};

export default config;
