/**
 * Environment Configuration
 * Safely loads and validates environment variables
 */

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const APP_NAME = import.meta.env.VITE_APP_NAME || 'Ziyaulharmayn App';
const APP_VERSION = import.meta.env.VITE_APP_VERSION || '1.0.0';

/**
 * Validate that required environment variables are set
 */
if (!GEMINI_API_KEY) {
  console.error('❌ VITE_GEMINI_API_KEY is not defined');
  console.error('   Create frontend/.env.local and add your API key');
  throw new Error('VITE_GEMINI_API_KEY environment variable is required');
}

if (!API_BASE_URL) {
  console.error('❌ VITE_API_BASE_URL is not defined');
  console.error('   Create frontend/.env.local and add your backend URL');
  throw new Error('VITE_API_BASE_URL environment variable is required');
}

/**
 * Application Configuration Object
 */
export const config = {
  geminiApiKey: GEMINI_API_KEY,
  apiBaseUrl: API_BASE_URL,
  appName: APP_NAME,
  appVersion: APP_VERSION,
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
};

/**
 * Log configuration in development mode
 */
if (config.isDevelopment) {
  console.log('🔧 Application Configuration Loaded');
  console.log(`   App: ${config.appName} v${config.appVersion}`);
  console.log(`   API: ${config.apiBaseUrl}`);
}

export default config;
