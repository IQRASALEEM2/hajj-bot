"""Backend Configuration Module

This module loads and validates environment variables for safe configuration.
Never hardcode secrets - always use environment variables.
"""

import os
from dotenv import load_dotenv
from typing import List

# Load environment variables from .env file
load_dotenv()

# ============================================================================
# CRITICAL SECURITY SETTINGS - API KEYS & SECRETS
# ============================================================================

GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')
if not GEMINI_API_KEY:
    raise ValueError(
        '❌ GEMINI_API_KEY environment variable is not set.\n'
        '   Create backend/.env and add your API key from Google Cloud Console.\n'
        '   Get free key: https://aistudio.google.com/app/apikey'
    )

DATABASE_URL = os.getenv('DATABASE_URL', '')

# ============================================================================
# SERVER CONFIGURATION
# ============================================================================

SERVER_HOST = os.getenv('SERVER_HOST', '0.0.0.0')
SERVER_PORT = int(os.getenv('SERVER_PORT', 5000))

# ============================================================================
# GEMINI AI MODEL CONFIGURATION
# ============================================================================

GEMINI_MODEL = os.getenv('GEMINI_MODEL', 'gemini-2.0-flash-lite')

# Supported models (ranked by quality)
SUPPORTED_MODELS = {
    'gemini-2.0-flash-lite': 'Fastest (free tier)',
    'gemini-1.5-flash': 'Fast with good quality',
    'gemini-2.0-flash': 'Fastest with best quality',
}

if GEMINI_MODEL not in SUPPORTED_MODELS:
    raise ValueError(
        f'❌ Invalid GEMINI_MODEL: {GEMINI_MODEL}\n'
        f'   Supported models: {list(SUPPORTED_MODELS.keys())}'
    )

# ============================================================================
# CORS CONFIGURATION - SECURITY
# ============================================================================

ALLOWED_ORIGINS = os.getenv(
    'ALLOWED_ORIGINS',
    'http://localhost:3000,https://your-app.vercel.app'
).split(',')

# In production, restrict CORS to your frontend domain only
CORS_CONFIG = {
    'allow_origins': [origin.strip() for origin in ALLOWED_ORIGINS],
    'allow_credentials': True,
    'allow_methods': ['GET', 'POST', 'OPTIONS'],
    'allow_headers': ['Content-Type', 'Authorization'],
}

# ============================================================================
# LANGUAGE CONFIGURATION
# ============================================================================

SUPPORTED_LANGUAGES = {
    'ur': 'Urdu (اردو)',
    'en': 'English',
    'ar': 'Arabic (العربية)',
}

DEFAULT_LANGUAGE = 'en'

# ============================================================================
# FEATURE FLAGS
# ============================================================================

DEBUG_MODE = os.getenv('DEBUG_MODE', 'false').lower() == 'true'
LOG_REQUESTS = os.getenv('LOG_REQUESTS', 'true').lower() == 'true'

# ============================================================================
# CONFIGURATION SUMMARY - DISPLAY ON STARTUP
# ============================================================================

if DEBUG_MODE:
    print('\n' + '='*70)
    print('🔧 BACKEND CONFIGURATION LOADED')
    print('='*70)
    print(f'\n📋 Server:')
    print(f'   Host: {SERVER_HOST}')
    print(f'   Port: {SERVER_PORT}')
    print(f'\n🤖 AI Model:')
    print(f'   Model: {GEMINI_MODEL}')
    print(f'   Description: {SUPPORTED_MODELS[GEMINI_MODEL]}')
    print(f'\n🌐 CORS:')
    print(f'   Allowed Origins: {ALLOWED_ORIGINS}')
    print(f'\n🗣️  Languages:')
    for code, name in SUPPORTED_LANGUAGES.items():
        print(f'   {code}: {name}')
    print('\n' + '='*70 + '\n')
