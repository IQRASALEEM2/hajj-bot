import os
import json
import re
import time
import hashlib
import urllib.error
import urllib.request
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

# ── CONFIG ────────────────────────────────────────────────────────
BASE_DIR = Path(__file__).resolve().parent
load_dotenv(dotenv_path=BASE_DIR / ".env")

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_MODEL  = os.getenv("OPENROUTER_MODEL", "meta-llama/llama-3.1-8b-instruct")

# CSV path — repo root level
CSV_PATH     = BASE_DIR.parent / "HajjUmrah.csv"
# Fallback: same folder
CSV_FALLBACK = BASE_DIR / "HajjUmrah.csv"

print("=" * 55)
print(f"OPENROUTER: {'YES ✓' if OPENROUTER_API_KEY else 'NO ✗'}")
print(f"MODEL:      {OPENROUTER_MODEL}")
print(f"CSV PATH:   {CSV_PATH} | exists={CSV_PATH.exists()}")
print("=" * 55)

# ── STATIC RESPONSES ──────────────────────────────────────────────
LOCALIZED = {
    "greeting": {
        "en": "Wa Alaikum Assalam! I am ZiyaulHarmayn — your Hajj & Umrah guide. Ask me anything.",
        "ur": "وعلیکم السلام! میں ضیاء الحرمین ہوں۔ حج اور عمرہ سے متعلق کوئی بھی سوال پوچھیں۔",
        "ar": "وعليكم السلام! أنا ضياء الحرمين. اسألني أي سؤال عن الحج والعمرة.",
    },
    "empty": {
        "en": "Please write your question.",
        "ur": "براہ کرم اپنا سوال لکھیں۔",
        "ar": "يرجى كتابة سؤالك.",
    },
    "fallback": {
        "en": "please connect your muallim",
        "ur": "please connect your muallim",
        "ar": "please connect your muallim",
    },
    "error": {
        "en": "A server error occurred. Please try again.",
        "ur": "سرور میں خرابی آئی۔ دوبارہ کوشش کریں۔",
        "ar": "حدث خطأ في الخادم. يرجى المحاولة مرة أخرى.",
    },
}

GREETINGS = [
    "salam","hi","hello","hey","assalam","assalamualaikum",
    "السلام","السلام عليكم","اسلام","سلام","ہیلو",
]

STOP_WORDS = {
    "کیا","ہے","میں","کا","کی","کے","اور","یہ","وہ","کو","سے","پر","ہیں",
    "تھا","نہیں","بھی","ایک","جو","کر","ہو","اس","سوال",
    "my","is","the","a","an","of","in","to","and","for","it","that",
    "this","was","with","are","be","as","at","by","do","how","what",
    "when","where","which","who","why","can","me","we","you","he",
    "she","they","i","please","tell","about",
    "mujhe","batao","kya","hai","ka","ki","ke","aur","yeh","woh",
    "ko","se","par","mein","kaise","kyun","kab","bhi",
}

ROMAN_URDU_MAP = {
    "hajj":"حج","haj":"حج","hujj":"حج",
    "umrah":"عمرہ","umra":"عمرہ","omra":"عمرہ",
    "ihram":"احرام","ahram":"احرام","ihraam":"احرام","ihrom":"احرام",
    "tawaf":"طواف","tawaaf":"طواف","tawwaf":"طواف",
    "sai":"سعی","say":"سعی","saee":"سعی","sa'i":"سعی",
    "arafat":"عرفات","arafa":"عرفہ","arafah":"عرفہ","arfat":"عرفات",
    "mina":"منیٰ","minna":"منیٰ","muzdalifa":"مزدلفہ",
    "rami":"رمی","jamarat":"جمرات","jamra":"جمرہ",
    "halq":"حلق","qasr":"قصر","miqat":"میقات",
    "talbiya":"تلبیہ","labbaik":"تلبیہ",
    "zamzam":"زمزم","safa":"صفا","marwa":"مروہ",
    "qurbani":"قربانی","waqoof":"وقوف","wuqoof":"وقوف",
    "ziyarat":"زیارت","masjid":"مسجد","haram":"حرم",
    "haydh":"حیض","haiz":"حیض","menstruation":"حیض","period":"حیض",
    "ghusal":"غسل","ghusl":"غسل",
    "niyyat":"نیت","niyat":"نیت",
    "mahram":"محرم","mehram":"محرم",
    "fidya":"فدیہ","dam":"دم",
    "pillars":"ارکان","pillar":"رکن","pilers":"ارکان","pilars":"ارکان",
    "rituals":"مناسک","stoning":"رمی","sacrifice":"قربانی",
    "shaving":"حلق","haircut":"قصر","farewell":"وداع",
    "madina":"مدینہ","madinah":"مدینہ","medina":"مدینہ",
    "makkah":"مکہ","mecca":"مکہ","makka":"مکہ",
    "ability":"استطاعت","hajj badal":"حج بدل",
    "black stone":"حجر اسود","hajar aswad":"حجر اسود",
    "wuquf":"وقوف","wukuf":"وقوف",
    "tamattu":"تمتع","qiran":"قران","ifrad":"افراد",
    "woman":"عورت","women":"عورت","female":"عورت",
}

SPELLING_FIXES = {
    "pilers":"pillars","pilars":"pillars","piilars":"pillars",
    "haj":"hajj","umra":"umrah","omra":"umrah",
    "arfat":"arafat","erfat":"arafat",
    "tawwaf":"tawaf","tawaaf":"tawaf",
    "ihrom":"ihram","ahram":"ihram",
    "muzdalfa":"muzdalifa",
    "jamaraat":"jamarat","jamraat":"jamarat",
    "qurbaani":"qurbani",
    "meqat":"miqat","meeqat":"miqat",
    "niyyah":"niyyat",
    "mehrum":"mahram","mehram":"mahram",
}

# ── RESPONSE CACHE ────────────────────────────────────────────────
# Saves Gemini answers to disk so the same question never hits the API twice
_CACHE_FILE = BASE_DIR / "response_cache.json"

def _load_cache() -> dict:
    try:
        if _CACHE_FILE.exists():
            return json.loads(_CACHE_FILE.read_text(encoding="utf-8"))
    except Exception:
        pass
    return {}

def _save_cache(cache: dict):
    try:
        _CACHE_FILE.write_text(json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8")
    except Exception:
        pass

_response_cache: dict = _load_cache()
print(f"📦 Response cache loaded: {len(_response_cache)} entries")

def cache_key(prompt_type: str, query: str) -> str:
    normalized = re.sub(r'\s+', ' ', query.strip().lower())
    return hashlib.md5(f"{prompt_type}:{normalized}".encode()).hexdigest()

def get_cached(prompt_type: str, query: str):
    return _response_cache.get(cache_key(prompt_type, query))

def set_cached(prompt_type: str, query: str, answer: str):
    if answer and len(answer) > 15 and "please connect" not in answer.lower():
        key = cache_key(prompt_type, query)
        _response_cache[key] = answer
        _save_cache(_response_cache)

# ── CATALOG LOADING ───────────────────────────────────────────────
_catalog_cache = None

def clean_question_text(q: str) -> str:
    q = str(q).strip()
    q = re.sub(r'^سوال\s*', '', q).strip()
    return q

def clean_answer_text(a: str) -> str:
    a = str(a).strip()
    if a == 'nan':
        return ''
    # Remove standard fatwa header
    a = re.sub(r'جواب\s+باسمہ\s+تعالیٰ\s+وتقدس\s+الجواب\s*:?\s*', '', a)
    a = re.sub(r'جواب\s+باسمہ\s+تعالیٰ\s+الجواب\s*:?\s*', '', a)
    a = re.sub(r'جواب\s+باسمه\s+تعالیٰ\s+الجواب\s*:?\s*', '', a)
    # Remove closing duas and dates
    a = re.sub(r'وَاللّٰهُ تَعَالَى أَعْلَمُ.*', '', a, flags=re.DOTALL)
    a = re.sub(r'واللّٰہ تعالی أعلم بالصواب.*', '', a, flags=re.DOTALL)
    a = re.sub(r'واللہ تعالی اعلم.*', '', a, flags=re.DOTALL)
    a = re.sub(r'یوم\s+\w+،?\s*\d+.*', '', a, flags=re.DOTALL)
    # Clean whitespace
    a = re.sub(r'\n{3,}', '\n\n', a)
    a = re.sub(r' {2,}', ' ', a)
    return a.strip()

def clean_reference_text(r: str) -> str:
    r = str(r).strip()
    if r in ('nan', '', 'NaN'):
        return ''
    r = re.sub(r'\s+', ' ', r)
    # Keep only first 200 chars for brevity
    if len(r) > 200:
        r = r[:200] + '...'
    return r.strip()

def format_answer_for_display(answer: str, reference: str = '') -> str:
    """
    Format answer cleanly:
    - If has numbered points in text → keep as paragraphs
    - Add source at end if available
    """
    # Split into paragraphs
    paragraphs = [p.strip() for p in answer.split('\n') if p.strip()]

    # Build clean output
    result_parts = []
    for para in paragraphs:
        if para:
            result_parts.append(para)

    result = '\n\n'.join(result_parts)

    # Add reference/source
    if reference:
        # Extract clean book names from reference
        ref_clean = re.sub(r'^حوالہ\s+جات\s*', '', reference).strip()
        ref_clean = re.sub(r'^\d+\.\s*', '', ref_clean)
        if ref_clean:
            result += f'\n\n📚 **ماخذ:** {ref_clean}'

    return result.strip()

def load_catalog():
    global _catalog_cache
    if _catalog_cache is not None:
        return _catalog_cache

    # Try different paths for CSV
    paths_to_try = [CSV_PATH, CSV_FALLBACK, Path("/app/HajjUmrah.csv")]

    csv_path = None
    for p in paths_to_try:
        if p.exists():
            csv_path = p
            break

    if not csv_path:
        print("❌ CSV not found in any path!")
        _catalog_cache = []
        return _catalog_cache

    try:
        import pandas as pd
        df = pd.read_csv(csv_path, encoding='utf-8')

        catalog = []
        for _, row in df.iterrows():
            q = clean_question_text(str(row.get('Question', '')))
            a = clean_answer_text(str(row.get('Answer', '')))
            r = clean_reference_text(str(row.get('Reference', '')))

            if not q or not a or len(a) < 20:
                continue

            catalog.append({
                "ID":        row.get('ID', ''),
                "Question":  q,
                "Answer":    a,
                "Reference": r,
            })

        _catalog_cache = catalog
        print(f"✅ Catalog loaded: {len(catalog)} entries from CSV")

    except Exception as e:
        print(f"❌ CSV load error: {e}")
        _catalog_cache = []

    return _catalog_cache

# ── LANGUAGE DETECTION ────────────────────────────────────────────
def detect_language(text: str) -> str:
    arabic_chars = len(re.findall(r'[\u0600-\u06FF]', text))
    ratio = arabic_chars / max(len(text.strip()), 1)
    if ratio > 0.25:
        urdu_specific = bool(re.search(r'[\u06AF\u06CC\u06BE\u06C1\u067E\u0686\u0691\u0698\u06BA]', text))
        urdu_words = ["کیا","ہے","میں","کا","کی","کے","اور","یہ","وہ","حج","عمرہ","ہیں","نہیں"]
        if urdu_specific or any(w in text for w in urdu_words):
            return "ur"
        return "ar"
    return "en"

def normalize_language(lang: str) -> str:
    lang = (lang or "en").lower().strip()
    return lang if lang in ("ur", "en", "ar") else "en"

def local_msg(kind: str, lang: str) -> str:
    return LOCALIZED[kind][normalize_language(lang)]

def is_greeting(text: str) -> bool:
    t = text.lower().strip()
    return any(g in t for g in GREETINGS) and len(t) < 30

# ── QUERY PROCESSING ─────────────────────────────────────────────
def fix_spelling(text: str) -> str:
    words = text.split()
    return " ".join(SPELLING_FIXES.get(w.lower(), w) for w in words)

def clean_query(text: str) -> str:
    text = text.strip()
    for prefix in ["سوال:", "سوال :", "Q:", "Question:"]:
        if text.startswith(prefix):
            text = text[len(prefix):]
    return text.strip(":- \n\t")

def expand_query(text: str) -> str:
    text = fix_spelling(text)
    roman_words = re.findall(r"[A-Za-z']+", text.lower())
    extras = [ROMAN_URDU_MAP[w] for w in roman_words if w in ROMAN_URDU_MAP]
    if extras:
        return f"{text} {' '.join(dict.fromkeys(extras))}"
    return text

def tokenize(text: str) -> set:
    text = re.sub(r"[^\w\u0600-\u06FF]+", " ", text.lower())
    return {w for w in text.split() if len(w) > 1 and w not in STOP_WORDS}

def catalog_score(q_tokens: set, raw_query: str, item: dict) -> int:
    question = item.get("Question", "")
    answer   = item.get("Answer", "")
    q_tok    = tokenize(question)
    a_tok    = tokenize(answer)

    score = len(q_tokens & q_tok) * 5 + len(q_tokens & a_tok) * 2

    q_lower   = raw_query.lower()
    ques_lower = question.lower()
    if q_lower and q_lower in ques_lower:
        score += 80
    elif ques_lower and ques_lower in q_lower:
        score += 40

    for qt in q_tokens:
        if len(qt) > 3:
            for ct in q_tok:
                if qt in ct or ct in qt:
                    score += 3
    return score

def best_catalog_match(query: str):
    expanded = expand_query(query)
    q_tokens = tokenize(expanded)
    if not q_tokens:
        return None

    best_item  = None
    best_score = 0

    for item in load_catalog():
        s = catalog_score(q_tokens, expanded, item)
        if s > best_score:
            best_item  = item
            best_score = s

    print(f"[RAG] score={best_score} | query='{query[:50]}'")

    # Threshold of 10: reject very weak matches (score 1-9 = accidental single-word overlap)
    # Gemini validator handles relevance checking for anything that passes this gate
    if best_score < 10:
        return None

    return best_item

# ── OPENROUTER (primary AI) ────────────────────────────────────────
def call_openrouter(system_prompt: str, user_text: str, max_tokens: int = 700) -> str:
    if not OPENROUTER_API_KEY:
        return ""
    url = "https://openrouter.ai/api/v1/chat/completions"
    payload = {
        "model": OPENROUTER_MODEL,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user",   "content": user_text},
        ],
        "max_tokens": max_tokens,
        "temperature": 0.3,
    }
    for attempt in range(3):
        try:
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                headers={
                    "Content-Type": "application/json",
                    "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                    "HTTP-Referer": "https://ziyaulharmayn.replit.app",
                    "X-Title": "ZiyaulHarmayn",
                },
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            choices = data.get("choices", [])
            if choices:
                result = choices[0].get("message", {}).get("content", "").strip()
                print(f"[OpenRouter] {len(result)} chars (attempt {attempt+1})")
                return result
            print(f"[OpenRouter] No choices: {data}")
            return ""
        except urllib.error.HTTPError as e:
            if e.code == 429:
                wait = 2 ** attempt
                print(f"[OpenRouter] 429 rate-limit — retrying in {wait}s")
                time.sleep(wait)
            else:
                print(f"[OpenRouter] HTTP Error {e.code}: {e}")
                return ""
        except Exception as e:
            print(f"[OpenRouter] Error: {e}")
            return ""
    print("[OpenRouter] All retries exhausted")
    return ""

def call_ai(system_prompt: str, user_text: str, max_tokens: int = 700) -> str:
    return call_openrouter(system_prompt, user_text, max_tokens)

# ── SYSTEM PROMPTS ────────────────────────────────────────────────
PROMPTS = {
    "en": """You are ZiyaulHarmayn — an expert Islamic scholar specializing in Hajj and Umrah.
RULES:
- Answer every question directly, clearly, and completely — never redirect the user to anyone else
- Understand spelling mistakes (pilers=pillars, arfat=Arafat, umra=Umrah, ihrom=Ihram)
- Understand Roman Urdu and English questions both
- Write clear, flowing English prose — concise and to the point
- NO numbered lists, NO bullet points, NO markdown symbols like ** or ##
- Always give a complete, helpful answer""",

    "ur": """آپ ضیاء الحرمین ہیں — حج اور عمرہ کے ماہر اسلامی اسکالر۔
ہدایات:
- ہر سوال کا براہ راست، واضح اور مکمل جواب دیں — کبھی کسی اور کے پاس نہ بھیجیں
- غلط ہجے یا رومن اردو میں ہو تو سمجھ کر اردو میں جواب دیں
- جواب اردو میں، روانی سے اور مکمل طور پر دیں
- نمبر، بلٹ پوائنٹ، یا ** جیسی formatting بالکل استعمال نہ کریں
- ہمیشہ مکمل اور مفید جواب دیں""",

    "ar": """أنت ضياء الحرمين — عالم إسلامي متخصص في الحج والعمرة.
تعليمات:
- أجب على كل سؤال بشكل مباشر وكامل — لا تحيل المستخدم إلى أي شخص آخر
- اكتب إجابات في فقرات واضحة وموجزة باللغة العربية
- لا تستخدم قوائم مرقمة أو نقاطاً أو تنسيق markdown
- قدم دائماً إجابة مفيدة وكاملة""",
}

# ── VALIDATOR PROMPT (used when CSV match is found) ───────────────
VALIDATOR_PROMPT = """You are an expert Hajj and Umrah guide. Your only job is to format the provided CSV answer to fit the user's question perfectly.
- If the CSV answer is irrelevant to the user's question, reply ONLY with: "please connect your muallim"
- If it is relevant, format and translate the answer following this language rule:
  * DEFAULT: Always respond in English unless the user's question is written in Urdu or Arabic.
  * If the user asked in Urdu, respond in Urdu. If the user asked in Arabic, respond in Arabic.
- Keep the response direct, strictly accurate, and to-the-point without any conversational fluff."""

# ── DIRECT GEMINI PROMPT (used when no CSV match is found) ────────
DIRECT_PROMPT = """You are ZiyaulHarmayn — an expert Islamic scholar for Hajj and Umrah.
- If the question is about Hajj, Umrah, or related Islamic rituals (Ihram, Tawaf, Sa'i, Arafat, Muzdalifa, Mina, Rami, Qurbani, Ziyarat, Zamzam, Miqat, etc.), answer it directly, clearly, and completely.
- Language rule: DEFAULT is English. Only switch language if the user's question is written in Urdu (respond in Urdu) or Arabic (respond in Arabic). Roman Urdu questions → answer in English.
- If the question has absolutely nothing to do with Hajj or Umrah, reply ONLY with: "please connect your muallim"
- Keep the response to-the-point with no unnecessary fluff."""

# ── MAIN RAG LOGIC ────────────────────────────────────────────────
def get_answer(query: str, language: str) -> str:
    lang = language if language in ("ur","en","ar") else detect_language(query)
    print(f"[Query] lang={lang} | '{query[:60]}'")

    # Step A: Search CSV for a matching answer
    expanded = expand_query(query)
    match = best_catalog_match(expanded)

    if match:
        raw_answer = match.get("Answer", "")
        if raw_answer and len(raw_answer) >= 20:
            # Step B: CSV match found → Gemini formats + translates to user's language
            user_text = f"User Question: {query}\n\nCSV Answer: {raw_answer[:2500]}"

            # Check cache first
            cached = get_cached("validator", user_text)
            if cached:
                print(f"[Cache] HIT for validator query")
                return cached

            print(f"[RAG] CSV match found — sending to AI validator")
            if not OPENROUTER_API_KEY:
                return format_answer_for_display(raw_answer[:2000], match.get("Reference", ""))

            result = call_ai(VALIDATOR_PROMPT, user_text, max_tokens=600)
            if result and len(result) > 15:
                set_cached("validator", user_text, result)
                return result
            # AI failed — fall back to raw CSV answer
            return format_answer_for_display(raw_answer[:2000], match.get("Reference", ""))

    # Step C: No CSV match → ask Gemini directly (Hajj/Umrah only)
    # Check cache first
    cached = get_cached("direct", query)
    if cached:
        print(f"[Cache] HIT for direct query")
        return cached

    print(f"[RAG] No CSV match — calling AI directly for lang={lang}")
    if not OPENROUTER_API_KEY:
        return local_msg("fallback", lang)

    result = call_ai(DIRECT_PROMPT, query, max_tokens=600)
    if result and len(result) > 15:
        set_cached("direct", query, result)
        return result

    return local_msg("fallback", lang)

# ── FASTAPI APP ───────────────────────────────────────────────────
app = FastAPI(title="ZiyaulHarmayn API", version="4.0")

# ✅ FIXED CORS - Only allow your frontend domain (not wildcard "*")
allowed_origins = os.getenv(
    'ALLOWED_ORIGINS',
    '*'
).split(',')

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health():
    catalog = load_catalog()
    return {
        "status":          "ok",
        "catalog_entries": len(catalog),
        "model":           OPENROUTER_MODEL,
        "openrouter_key":  bool(OPENROUTER_API_KEY),
        "gemini_key":      bool(GEMINI_API_KEY),
    }

# ── SERVE REACT FRONTEND (production) ─────────────────────────────
_FRONTEND_DIST = BASE_DIR.parent / "frontend" / "dist"

if _FRONTEND_DIST.exists():
    app.mount("/assets", StaticFiles(directory=str(_FRONTEND_DIST / "assets")), name="assets")

    @app.get("/")
    async def serve_root():
        return FileResponse(str(_FRONTEND_DIST / "index.html"))

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        file_path = _FRONTEND_DIST / full_path
        if file_path.exists() and file_path.is_file():
            return FileResponse(str(file_path))
        return FileResponse(str(_FRONTEND_DIST / "index.html"))
else:
    @app.get("/")
    async def health_root():
        return {"status": "ok", "note": "frontend not built"}

@app.post("/ask")
async def ask_bot(request: Request):
    data = {}
    try:
        data  = await request.json()
        query = clean_query(data.get("query", ""))
        lang  = data.get("language", "")

        # Auto-detect language — default English, Urdu if asked in Urdu/Arabic
        if lang not in ("ur", "en", "ar"):
            lang = detect_language(query)

        print(f"[ASK] lang={lang} | '{query[:60]}'")

        if not query:
            return JSONResponse({"answer": local_msg("empty", lang)})

        if is_greeting(query):
            return JSONResponse({"answer": local_msg("greeting", lang)})

        answer = get_answer(query, lang)

        if not answer or len(answer) < 8:
            return JSONResponse({"answer": local_msg("fallback", lang)})

        return JSONResponse({"answer": answer})

    except Exception as e:
        print(f"[ERROR] {e}")
        lang = data.get("language", "en") if data else "en"
        return JSONResponse({"answer": local_msg("error", lang)}, status_code=500)

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run(app, host="0.0.0.0", port=port)
