/**
 * API Client
 * Handles all requests to the backend with proper error handling
 */

import { config } from '../config/env';

interface AskRequest {
  query: string;
  language: 'ur' | 'en' | 'ar';
}

interface AskResponse {
  answer: string;
  source?: string;
  language: string;
}

/**
 * Ask a question to the Gemini chatbot
 */
export async function askChatbot(request: AskRequest): Promise<AskResponse> {
  try {
    const response = await fetch(`${config.apiBaseUrl}/ask`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('❌ Failed to get response from chatbot:', error);
    throw error;
  }
}

/**
 * Check backend health status
 */
export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${config.apiBaseUrl}/health`);
    return response.ok;
  } catch (error) {
    console.error('⚠️  Backend health check failed:', error);
    return false;
  }
}
