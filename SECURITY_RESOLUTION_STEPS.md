# Security Resolution & CSV Response Formatting Guide

---

## PART 1: SECURITY ISSUE RESOLUTION

### Issue: Gemini API Key Leak

---

## STEP 1: Immediate API Key Rotation

### Action 1.1: Revoke Compromised Key
- **Where:** Google Cloud Console
- **Path:** APIs & Services → Credentials
- **Action:** Delete the exposed GEMINI_API_KEY immediately
- **Timeline:** Complete within 1 hour

### Action 1.2: Create New API Key
- **Navigate to:** Google Cloud Console → APIs & Services → Credentials
- **Click:** "+ Create Credentials" → API Key
- **Restrict to:** Only Gemini API
- **Restriction:** Application restrictions → Select "Android apps", "iOS apps", "Web sites"
- **Save:** Copy the new key securely

---

## STEP 2: Remove Key from Repository History

### Action 2.1: Remove from Current Files
```bash
# Frontend
rm frontend/.env
rm frontend/.env.local

# Backend  
rm backend/.env
```

### Action 2.2: Purge from Git History
```bash
# Install git-filter-repo (if not already installed)
pip install git-filter-repo

# Remove all instances of GEMINI_API_KEY
git filter-repo --replace-text /path/to/replacement.txt

# Force push (⚠️ WARNING: This rewrites history)
git push origin main --force
```

**Replacement file content:**
```
GEMINI_API_KEY=AIza==>***REDACTED***
```

---

## STEP 3: Implement Secure Environment Variables

### Action 3.1: Create .env.example (Template Only - No Real Values)

**File: `frontend/.env.example`**
```
VITE_GEMINI_API_KEY=your_key_here
VITE_APP_NAME=Ziyaulharmayn App
```

**File: `backend/.env.example`**
```
GEMINI_API_KEY=your_key_here
DATABASE_URL=your_db_url
```

### Action 3.2: Update .gitignore (Both Frontend & Backend)

**File: `frontend/.gitignore`** (ADD these lines)
```
# Environment variables
.env
.env.local
.env.*.local
.env.production.local

# Sensitive files
*.key
*.pem
secrets/
```

**File: `backend/.gitignore`** (ADD these lines)
```
# Environment variables
.env
.env.local
.env.*.local
.env.production.local

# Sensitive files
*.key
*.pem
secrets/
config/credentials/
```

---

## STEP 4: Update Code to Use Environment Variables

### Action 4.1: Frontend Configuration

**File: `frontend/src/config/env.ts`**
```typescript
export const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  throw new Error('VITE_GEMINI_API_KEY is not defined. Check your .env.local file');
}

export const config = {
  geminiApiKey: GEMINI_API_KEY,
  appName: import.meta.env.VITE_APP_NAME || 'Ziyaulharmayn App',
};
```

### Action 4.2: Backend Configuration

**File: `backend/config.py`**
```python
import os
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')

if not GEMINI_API_KEY:
    raise ValueError('GEMINI_API_KEY environment variable is not set')

CONFIG = {
    'gemini_api_key': GEMINI_API_KEY,
    'database_url': os.getenv('DATABASE_URL'),
}
```

---

## STEP 5: Set Up GitHub Secrets for CI/CD

### Action 5.1: Add Repository Secrets

**Navigate to:**
- GitHub → Repository Settings → Secrets and variables → Actions

**Create Secret 1:**
- Name: `GEMINI_API_KEY`
- Value: (Paste your new API key)

**Create Secret 2:**
- Name: `DATABASE_URL` (if applicable)
- Value: (Your database connection string)

### Action 5.2: Update GitHub Actions Workflow

**File: `.github/workflows/deploy.yml`**
```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Set up environment
        run: |
          echo "VITE_GEMINI_API_KEY=${{ secrets.GEMINI_API_KEY }}" > frontend/.env.local
          echo "GEMINI_API_KEY=${{ secrets.GEMINI_API_KEY }}" > backend/.env
      
      - name: Build and Deploy
        run: |
          npm install
          npm run build
```

---

## STEP 6: Configure Local Development Environment

### Action 6.1: Frontend Setup

**File: `frontend/.env.local` (Local machine only - DO NOT COMMIT)**
```
VITE_GEMINI_API_KEY=your_new_api_key_here
VITE_APP_NAME=Ziyaulharmayn App
```

### Action 6.2: Backend Setup

**File: `backend/.env` (Local machine only - DO NOT COMMIT)**
```
GEMINI_API_KEY=your_new_api_key_here
DATABASE_URL=your_database_url
```

### Action 6.3: Create Setup Script

**File: `setup.sh`**
```bash
#!/bin/bash

echo "🔒 Setting up secure environment..."

# Frontend setup
echo "Setting up frontend..."
cp frontend/.env.example frontend/.env.local
echo "✅ Created frontend/.env.local - Update with your API key"

# Backend setup
echo "Setting up backend..."
cp backend/.env.example backend/.env
echo "✅ Created backend/.env - Update with your API key"

echo ""
echo "⚠️  IMPORTANT:"
echo "1. Open frontend/.env.local and add your GEMINI_API_KEY"
echo "2. Open backend/.env and add your GEMINI_API_KEY"
echo "3. Never commit these files"
echo ""
echo "✅ Setup complete!"
```

---

## STEP 7: Verification Checklist

### ✅ Security Checklist

- [ ] Old API key revoked in Google Cloud Console
- [ ] New API key created and stored securely
- [ ] `.env` files removed from repository
- [ ] Git history cleaned (if key was committed)
- [ ] `.env.example` files created without real keys
- [ ] `.gitignore` updated to exclude environment files
- [ ] Code refactored to use `process.env` / `os.getenv()`
- [ ] GitHub Secrets configured
- [ ] CI/CD workflow uses GitHub Secrets
- [ ] Local `.env` files created and populated
- [ ] Team members notified about new setup process

### 🧪 Testing Steps

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# Verify app loads without API errors
```

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
# Verify Gemini API connection works
```

---

---

## PART 2: CSV RESPONSE FORMATTING GUIDE

### Purpose: Transform Raw Answers into Formatted, Easy-to-Understand Responses

---

## STEP 1: Understand the Flow

```
RECEIVE QUESTION
       ↓
SEARCH CATALOG/DOCUMENTATION
       ↓
FORMAT ANSWER (Apply formatting rules)
       ↓
OUTPUT TO CSV (Structured, not raw copy-paste)
       ↓
USER RECEIVES CLEAR, FORMATTED ANSWER
```

---

## STEP 2: Response Formatting Rules

### Rule 1: Steps Format
**When to use:** Setup instructions, processes, procedures

**Template:**
```
**Step 1:** [Action] - [Brief explanation]
**Step 2:** [Action] - [Brief explanation]
**Step 3:** [Action] - [Brief explanation]
```

**Example:**
```
How to setup environment variables?

**Step 1:** Create .env.local file - This file stores sensitive configuration
**Step 2:** Add GEMINI_API_KEY=your_key_here - Get key from Google Cloud Console
**Step 3:** Never commit this file - Add to .gitignore to prevent accidents
**Step 4:** Restart your application - Changes take effect after restart
```

### Rule 2: Lists Format
**When to use:** Features, options, requirements, collections

**Template:**
```
• **Item 1:** Description explaining what it is
• **Item 2:** Description explaining what it is
• **Item 3:** Description explaining what it is
```

**Example:**
```
What are the security best practices?

• **Use Environment Variables:** Store API keys outside the codebase
• **Rotate Keys Regularly:** Change compromised keys immediately
• **Use .gitignore:** Prevent accidental commits of sensitive files
• **Enable GitHub Secrets:** Use CI/CD secret management for deployments
```

### Rule 3: Code Format
**When to use:** Code examples, configurations, technical solutions

**Template:**
```
**Code Example:** [Brief description]
\`\`\`[language]
[code here]
\`\`\`
**Explanation:** [Why and how this works]
```

**Example:**
```
How to read environment variables in Node.js?

**Code Example:** Accessing API key safely
\`\`\`javascript
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  throw new Error('GEMINI_API_KEY is not defined');
}
\`\`\`
**Explanation:** This code reads the GEMINI_API_KEY from environment variables and throws an error if it's missing, preventing silent failures.
```

### Rule 4: Configuration Format
**When to use:** Settings, environment setup, configuration values

**Template:**
```
**Setting Name:** `value_or_format`
**Purpose:** [What this setting does]
**Example:** [Real example if applicable]
```

**Example:**
```
Environment Variable Configuration:

**VITE_GEMINI_API_KEY:** `your_api_key_here`
**Purpose:** Stores the Google Gemini API key for frontend authentication
**Example:** VITE_GEMINI_API_KEY=AIzaXyZ1234567890abcdef

**DATABASE_URL:** `postgres://user:password@host:port/dbname`
**Purpose:** Database connection string for backend services
**Example:** DATABASE_URL=postgres://admin:pass123@localhost:5432/ziyaulharmayn
```

---

## STEP 3: CSV Structure for Responses

### Column Headers
```
Question_ID | Question | Answer_Formatted | Answer_Type | Source
```

### Example CSV Rows

```csv
Q1|"How to setup GEMINI_API_KEY?"|"Step 1: Create .env.local file - Stores sensitive configuration<br>Step 2: Add GEMINI_API_KEY=your_key_here - From Google Cloud<br>Step 3: Add to .gitignore - Prevent accidental commits<br>Step 4: Restart application - Changes take effect"|Steps|Documentation

Q2|"What are API security best practices?"|"• Use Environment Variables - Keep secrets out of code<br>• Rotate Keys Regularly - Change compromised keys immediately<br>• Use .gitignore - Prevent accidental commits<br>• Enable GitHub Secrets - For CI/CD deployments"|List|Best Practices

Q3|"Show code to use environment variables"|"Code Example: Reading API key safely<br><code>const apiKey = process.env.GEMINI_API_KEY;</code><br>Explanation: This safely accesses the API key from environment variables and prevents hardcoding secrets in code"|Code|Documentation
```

---

## STEP 4: Conversion Examples

### Example 1: Raw → Formatted

**❌ RAW (Before):**
```
To setup environment variables, you need to create a .env file and add your API key. Then you need to make sure it's in .gitignore. After that restart the app.
```

**✅ FORMATTED (After):**
```
**Step 1:** Create .env.local file in your project root directory
**Step 2:** Add GEMINI_API_KEY=your_api_key_here (get key from Google Cloud Console)
**Step 3:** Update .gitignore with entry: .env.local
**Step 4:** Restart your application for changes to take effect
```

### Example 2: Raw → Formatted with Code

**❌ RAW (Before):**
```
Use process.env to access environment variables in Node.js and make sure to check if it exists before using it.
```

**✅ FORMATTED (After):**
```
**Step 1:** Access environment variable
\`\`\`javascript
const apiKey = process.env.GEMINI_API_KEY;
\`\`\`

**Step 2:** Add validation
\`\`\`javascript
if (!apiKey) {
  throw new Error('GEMINI_API_KEY is required');
}
\`\`\`

**Why:** This prevents your app from running with missing configuration, catching errors early.
```

---

## STEP 5: CSV Output Format Template

**File: `QUESTION_ANSWERS.csv`**
```csv
Question_ID,Question,Answer_Formatted,Answer_Type,Source,Date
Q1,"How to setup environment variables?","**Step 1:** Create .env.local<br>**Step 2:** Add API key<br>**Step 3:** Update .gitignore<br>**Step 4:** Restart app",Steps,Documentation,2026-05-21
Q2,"What are security best practices?","• Use Environment Variables<br>• Rotate Keys Regularly<br>• Use .gitignore<br>• Enable GitHub Secrets",List,Best Practices,2026-05-21
Q3,"Show environment variable code","**Code:** process.env.GEMINI_API_KEY<br>**Explanation:** Access secrets safely without hardcoding",Code,Documentation,2026-05-21
```

---

## STEP 6: Implementation Checklist

### For Each Question:

- [ ] Identify the question type (Setup, Configuration, Best Practice, etc.)
- [ ] Choose appropriate format (Steps, List, Code, Configuration)
- [ ] Break down into clear, numbered/bulleted points
- [ ] Add brief explanations for each point
- [ ] Include code examples if applicable
- [ ] Format for CSV (escape special characters)
- [ ] Add source reference (Documentation, Best Practices, etc.)
- [ ] Verify readability and clarity
- [ ] Test in CSV viewer

---

## Summary

| Format | Use For | Example |
|--------|---------|---------|
| **Steps** | Procedures, Setup, Processes | How to install dependencies |
| **Lists** | Collections, Features, Options | Security best practices |
| **Code** | Technical solutions, Examples | How to use API |
| **Configuration** | Settings, Variables, Formats | Environment variable setup |

**Golden Rule:** Every answer should be clear enough for a beginner to understand and follow without confusion.
