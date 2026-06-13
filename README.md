# ضیاء الحرمین | ZiyaulHarmayn — Full Stack App

Hajj & Umrah Islamic guide chatbot — Urdu, English, Arabic  
Backend: FastAPI + Gemini AI (free tier)  
Frontend: React + Vite + Tailwind  
Deployment: AWS (backend) + Vercel (frontend)

---

## Project Structure

```
ziya/
├── backend/
│   ├── chatbot.py              # FastAPI app + Gemini integration
│   ├── requirements.txt        # 4 lightweight packages only
│   ├── Dockerfile              # For AWS ECS / EC2
│   ├── .env.example            # Copy to .env and fill in
│   └── product_files/
│       └── product_catalog.json  # 30 Hajj/Umrah Q&A entries
│
└── frontend/
    ├── src/
    │   ├── App.tsx                         # Main router + state
    │   ├── main.tsx                        # Entry point
    │   ├── index.css                       # Global styles + CSS vars
    │   ├── lib/utils.ts                    # Tailwind merge util
    │   └── components/
    │       ├── screens/
    │       │   ├── SplashScreen.tsx        # Welcome / landing
    │       │   ├── ChatScreen.tsx          # Main chat UI
    │       │   ├── QuickAccessScreen.tsx   # Topic browser
    │       │   └── ProfileScreen.tsx       # App info + settings
    │       └── navigation/
    │           └── BottomNav.tsx           # Bottom tab bar
    ├── public/
    │   └── favicon.svg
    ├── index.html
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.ts
    ├── tsconfig.json
    ├── vercel.json             # Vercel SPA routing config
    └── .env.example
```

---

## Backend Setup (AWS)

### Option A — EC2 / Any Linux Server

```bash
# 1. Clone / upload backend folder
cd backend

# 2. Create .env from example
cp .env.example .env
# Edit .env and add your Gemini API key

# 3. Install dependencies
pip install -r requirements.txt

# 4. Run
uvicorn chatbot:app --host 0.0.0.0 --port 5000

# 5. (Production) Use systemd or pm2 equivalent
```

### Option B — Docker on AWS ECS / EC2

```bash
# Build image
docker build -t ziya-backend .

# Run container
docker run -d \
  -p 5000:5000 \
  -e GEMINI_API_KEY=your_key_here \
  -e GEMINI_MODEL=gemini-2.0-flash-lite \
  --name ziya-backend \
  ziya-backend
```

### Health Check
```
GET https://your-aws-url.com/health
→ { "status": "ok", "catalog_entries": 30, "model": "gemini-2.0-flash-lite" }
```

### API Endpoint
```
POST https://your-aws-url.com/ask
Content-Type: application/json

Body: { "query": "حج کے ارکان کیا ہیں؟", "language": "ur" }
Response: { "answer": "حج کے چار ارکان ہیں..." }

language options: "ur" | "en" | "ar"
```

---

## Frontend Setup (Vercel)

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Create .env.local
echo "VITE_API_BASE_URL=https://your-aws-backend-url.com" > .env.local

# 3. Run locally
npm run dev

# 4. Build for production
npm run build
```

### Deploy to Vercel

1. Push `frontend/` folder to GitHub repo
2. Go to [vercel.com](https://vercel.com) → New Project → Import repo
3. Set **Root Directory** to `frontend`
4. Add environment variable:
   - Key: `VITE_API_BASE_URL`
   - Value: `https://your-aws-backend-url.com`
5. Deploy ✓

---

## Gemini Free Models (ranked best to cheapest)

| Model | Speed | Quality | Free Tier |
|-------|-------|---------|-----------|
| `gemini-2.0-flash-lite` ✅ (default) | Fastest | Good | Yes |
| `gemini-1.5-flash` | Fast | Better | Yes (limited) |
| `gemini-2.0-flash` | Fast | Best free | Yes (limited) |

To change model: update `GEMINI_MODEL` in backend `.env`

---

## Features

- ✅ 3 languages: Urdu (RTL), English, Arabic (RTL)
- ✅ Offline-first: 30 catalog Q&A answered without API call
- ✅ Gemini fallback for questions not in catalog
- ✅ Text-to-speech (browser native)
- ✅ Quick Access topic browser with 6 categories
- ✅ Bottom navigation (Chat / Guide / About)
- ✅ Typing indicator animation
- ✅ Islamic green theme, mobile-first UI
- ✅ Lightweight: only 4 backend packages

---

## Get Gemini API Key (Free)

1. Go to: https://aistudio.google.com/app/apikey
2. Click "Create API Key"
3. Copy key → paste in backend `.env` as `GEMINI_API_KEY`

No credit card required for free tier.

---

## CORS Note

Backend allows all origins (`allow_origins=["*"]`).  
For production, replace with your Vercel domain:
```python
allow_origins=["https://your-app.vercel.app"]
```
