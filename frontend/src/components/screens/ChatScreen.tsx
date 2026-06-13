import { useState, useRef, useEffect, useCallback } from "react";
import {
  Send, Mic, MicOff, Volume2, StopCircle, Plus, MessageSquare,
  Trash2, Sparkles, BookOpen, Star, Copy, Check, Menu, X,
  ChevronRight, MapPin, Calendar, HelpCircle, Heart,
} from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────
interface Message   { id: string; role: "user" | "bot"; content: string; timestamp: Date; }
interface ChatSession { id: string; title: string; messages: Message[]; createdAt: Date; }
interface ChatScreenProps { initialQuestion?: string; onQuestionUsed?: () => void; }

const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL?.toString().trim() || "";
const ENDPOINT = API_BASE ? `${API_BASE.replace(/\/+$/, "")}/ask` : "/api/ask";

const GREETING = `Assalamu Alaikum! I am **ZiyaulHarmayn** — your dedicated Hajj & Umrah guide.

Ask me in any language — **English**, **Urdu**, **Arabic**, or **Roman Urdu**. I'll respond in the same language automatically.

I cover all Hajj & Umrah rituals, rulings, step-by-step guides, and fiqh questions.`;

// ── Guide Topics ──────────────────────────────────────────────────────────────
const GUIDE_TOPICS = [
  { icon: BookOpen, title: "Pillars & Obligations", questions: ["What are the pillars of Hajj?","What are the obligations of Hajj?","What are the conditions of Hajj?","How many types of Hajj are there?"] },
  { icon: MapPin,   title: "Hajj Rituals",          questions: ["How to wear Ihram?","When is Wuquf at Arafat?","How to perform Rami Jamarat?","How to perform Tawaf?"] },
  { icon: Star,     title: "Umrah Guide",            questions: ["Complete method of Umrah?","What are the pillars of Umrah?","How to perform Sa'i?","Halq or Qasr in Umrah?"] },
  { icon: Calendar, title: "Days of Hajj",           questions: ["What to do on 8 Dhul Hijja?","What to do on 9 Dhul Hijja?","What to do on 10 Dhul Hijja?","What to do in Muzdalifa?"] },
  { icon: HelpCircle, title: "Rulings & Issues",    questions: ["Can a menstruating woman do Tawaf?","Can a woman go Hajj without Mahram?","What are Ihram restrictions?","What is Hajj Badal?"] },
  { icon: Heart,    title: "Ziyarat",                questions: ["How to visit Madina Munawwarah?","Virtue of Masjid Quba?","How to drink Zamzam water?","What is Hajar al-Aswad?"] },
];

const LANG_VOICE: Record<string, string> = { ur: "ur-PK", ar: "ar-SA", en: "en-US" };
const genId = () => Math.random().toString(36).slice(2, 10);

function detectLang(text: string): string {
  const arabic = (text.match(/[\u0600-\u06FF]/g) || []).length;
  if (arabic / Math.max(text.length, 1) > 0.25) {
    const urduOnly = /[\u06AF\u06CC\u06BE\u06C1\u067E\u0686\u0691\u0698\u06BA]/.test(text);
    if (urduOnly || ["کیا","ہے","میں","کا","کی","کے","حج","عمرہ"].some(w => text.includes(w))) return "ur";
    return "ar";
  }
  return "en";
}

function stripForTTS(text: string) {
  return text.replace(/\*{1,3}(.*?)\*{1,3}/g,"$1").replace(/#+\s*/g,"").replace(/[-•]\s+/g," ").replace(/📚.*$/m,"").replace(/\n+/g," ").replace(/\s{2,}/g," ").trim();
}

function getSessionTitle(msgs: Message[]) {
  const f = msgs.find(m => m.role === "user");
  if (!f) return "New Chat";
  return f.content.slice(0,36) + (f.content.length > 36 ? "…" : "");
}

// ── Answer Parser & Renderer ──────────────────────────────────────────────────
type ASection =
  | { t: "para";     text: string }
  | { t: "bullets";  items: string[] }
  | { t: "numbered"; items: string[] }
  | { t: "source";   ref: string };

function parseAnswer(raw: string): ASection[] {
  const lines = raw.split(/\n+/).map(l => l.trim()).filter(Boolean);
  const out: ASection[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("📚")) {
      const ref = line.replace(/^📚\s*/,"").replace(/\*\*[^*]*\*\*[:：]\s*/,"").replace(/\*\*/g,"").trim();
      out.push({ t: "source", ref });
      i++; continue;
    }
    if (/^[-•*]\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-•*]\s/.test(lines[i]))
        items.push(lines[i++].replace(/^[-•*]\s*/,"").trim());
      out.push({ t: "bullets", items }); continue;
    }
    if (/^\d+[.)]\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+[.)]\s/.test(lines[i]))
        items.push(lines[i++].replace(/^\d+[.)]\s*/,"").trim());
      out.push({ t: "numbered", items }); continue;
    }
    out.push({ t: "para", text: line }); i++;
  }
  return out;
}

function InlineText({ text, color = "#1e293b" }: { text: string; color?: string }) {
  const parts = text.split(/(\*{1,2}[^*]+\*{1,2})/g);
  return (
    <>
      {parts.map((p, i) => {
        const b = p.match(/^\*{1,2}(.+)\*{1,2}$/);
        if (b) return <strong key={i} style={{ fontWeight: 600, color: "#0f172a" }}>{b[1]}</strong>;
        return <span key={i} style={{ color }}>{p}</span>;
      })}
    </>
  );
}

const SECTION_LIMIT = 5;

function RenderAnswer({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const isRtl = /[\u0600-\u06FF]/.test(text.slice(0, 100));
  const sections = parseAnswer(text);
  const nonSource = sections.filter(s => s.t !== "source");
  const sourceSection = sections.find(s => s.t === "source") as { t: "source"; ref: string } | undefined;
  const needsTrunc = nonSource.length > SECTION_LIMIT;
  const shown = expanded || !needsTrunc ? nonSource : nonSource.slice(0, SECTION_LIMIT);

  const fontFamily = isRtl
    ? "'Noto Nastaliq Urdu','Noto Sans Arabic',sans-serif"
    : "'Poppins','Segoe UI',sans-serif";
  const dir = isRtl ? "rtl" : "ltr";
  const baseText: React.CSSProperties = { fontFamily, fontSize: 13.5, lineHeight: isRtl ? 2.1 : 1.75, color: "#1e293b" };

  return (
    <div dir={dir} style={{ display: "flex", flexDirection: "column", gap: 10, wordBreak: "break-word", overflowWrap: "anywhere" }}>

      {shown.map((s, i) => {
        if (s.t === "para") return (
          <p key={i} style={{ ...baseText, margin: 0 }}>
            <InlineText text={s.text} />
          </p>
        );

        if (s.t === "bullets") return (
          <ul key={i} style={{ margin: 0, paddingInlineStart: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 5 }}>
            {s.items.map((item, j) => (
              <li key={j} style={{ display: "flex", alignItems: "flex-start", gap: 8, ...baseText }}>
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#059669", flexShrink: 0, marginTop: isRtl ? 10 : 6 }} />
                <span style={{ flex: 1 }}><InlineText text={item} /></span>
              </li>
            ))}
          </ul>
        );

        if (s.t === "numbered") return (
          <ol key={i} style={{ margin: 0, paddingInlineStart: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 5 }}>
            {s.items.map((item, j) => (
              <li key={j} style={{ display: "flex", alignItems: "flex-start", gap: 8, ...baseText }}>
                <span style={{ width: 20, height: 20, borderRadius: "50%", background: "#dcfce7", color: "#059669", fontSize: 11, fontWeight: 700, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", marginTop: 1 }}>
                  {j + 1}
                </span>
                <span style={{ flex: 1 }}><InlineText text={item} /></span>
              </li>
            ))}
          </ol>
        );

        return null;
      })}

      {/* Read More toggle */}
      {needsTrunc && (
        <button
          onClick={() => setExpanded(p => !p)}
          style={{
            alignSelf: isRtl ? "flex-end" : "flex-start", padding: "4px 14px",
            borderRadius: 20, border: "1.5px solid #bbf7d0",
            background: "#f0fdf4", color: "#059669",
            fontSize: 12, fontWeight: 600, cursor: "pointer",
            fontFamily: "'Poppins',sans-serif",
          }}
        >
          {expanded ? "Show Less ▲" : "Read More ▼"}
        </button>
      )}

      {/* Source card — always shown at bottom */}
      {sourceSection && (
        <div style={{
          marginTop: 6, padding: "8px 12px", borderRadius: 10,
          background: "linear-gradient(135deg,#f0fdf4,#dcfce7)",
          border: "1px solid #bbf7d0",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 4 }}>
            <BookOpen size={12} color="#059669" />
            <span style={{ fontSize: 11, fontWeight: 700, color: "#059669", fontFamily: "'Poppins',sans-serif", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Source
            </span>
          </div>
          <p style={{ ...baseText, fontSize: 12, color: "#065f46", margin: 0, lineHeight: 1.6 }}>
            {sourceSection.ref}
          </p>
        </div>
      )}
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
const ChatScreen = ({ initialQuestion = "", onQuestionUsed }: ChatScreenProps) => {
  const makeSession = (): ChatSession => ({
    id: genId(), title: "New Chat",
    messages: [{ id: "w", role: "bot", content: GREETING, timestamp: new Date() }],
    createdAt: new Date(),
  });

  const [sessions,    setSessions]    = useState<ChatSession[]>(() => { try { const s = localStorage.getItem("zh_sessions"); return s ? JSON.parse(s) : [makeSession()]; } catch { return [makeSession()]; } });
  const [activeId,    setActiveId]    = useState(() => { try { return localStorage.getItem("zh_activeId") || sessions[0]?.id || ""; } catch { return sessions[0]?.id || ""; } });
  const [input,       setInput]       = useState("");
  const [isTyping,    setIsTyping]    = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingId,  setSpeakingId]  = useState<string | null>(null);
  const [copiedId,    setCopiedId]    = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(true);
  const [guideOpen,   setGuideOpen]   = useState(false);
  const [openTopic,   setOpenTopic]   = useState<number | null>(null);

  const endRef         = useRef<HTMLDivElement>(null);
  const inputRef       = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  const active   = sessions.find(s => s.id === activeId) ?? sessions[0];
  const messages = active?.messages ?? [];

  useEffect(() => { try { localStorage.setItem("zh_sessions", JSON.stringify(sessions)); } catch {} }, [sessions]);
  useEffect(() => { try { localStorage.setItem("zh_activeId", activeId); } catch {} }, [activeId]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isTyping]);
  useEffect(() => { if (initialQuestion) { sendMessage(initialQuestion); onQuestionUsed?.(); } }, []);

  const updateSession = useCallback((id: string, fn: (s: ChatSession) => ChatSession) => {
    setSessions(prev => prev.map(s => s.id === id ? fn(s) : s));
  }, []);

  const newChat = () => {
    const s = makeSession();
    setSessions(p => [s, ...p]);
    setActiveId(s.id);
    setHistoryOpen(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const deleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions(prev => {
      const rest = prev.filter(s => s.id !== id);
      if (rest.length === 0) { const s = makeSession(); setActiveId(s.id); return [s]; }
      if (id === activeId) setActiveId(rest[0].id);
      return rest;
    });
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim(); if (!trimmed) return;
    const lang = detectLang(trimmed);
    const userMsg: Message = { id: genId(), role: "user", content: trimmed, timestamp: new Date() };
    const targetId = activeId;
    updateSession(targetId, s => ({ ...s, title: s.messages.filter(m => m.role === "user").length === 0 ? getSessionTitle([userMsg]) : s.title, messages: [...s.messages, userMsg] }));
    setInput(""); setIsTyping(true);
    try {
      const res = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: trimmed, language: lang }) });
      if (!res.ok) throw new Error();
      const data = await res.json();
      updateSession(targetId, s => ({ ...s, messages: [...s.messages, { id: genId(), role: "bot", content: data.answer || "I could not find an answer.", timestamp: new Date() }] }));
    } catch {
      updateSession(targetId, s => ({ ...s, messages: [...s.messages, { id: genId(), role: "bot", content: "Connection error. Please check your internet and try again.", timestamp: new Date() }] }));
    } finally { setIsTyping(false); }
  };

  const speak = (text: string, id: string) => {
    if (!window.speechSynthesis) return;
    if (speakingId === id) { window.speechSynthesis.cancel(); setSpeakingId(null); return; }
    window.speechSynthesis.cancel();

    const lang    = detectLang(text);
    const bcp47   = LANG_VOICE[lang] ?? "en-US";
    const cleaned = stripForTTS(text);

    const doSpeak = () => {
      const utt  = new SpeechSynthesisUtterance(cleaned);
      utt.lang   = bcp47;
      utt.rate   = lang === "ur" ? 0.8 : 0.9;
      const voices = window.speechSynthesis.getVoices();
      // Try exact match first, then language prefix match, then any available
      const pick =
        voices.find(v => v.lang === bcp47) ||
        voices.find(v => v.lang.startsWith(bcp47.split("-")[0])) ||
        voices.find(v => v.lang.startsWith("en"));
      if (pick) utt.voice = pick;
      utt.onstart = () => setSpeakingId(id);
      utt.onend   = () => setSpeakingId(null);
      utt.onerror = () => setSpeakingId(null);
      window.speechSynthesis.speak(utt);
    };

    // Voices may not be loaded yet — wait for them if needed
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      doSpeak();
    } else {
      window.speechSynthesis.onvoiceschanged = () => { doSpeak(); window.speechSynthesis.onvoiceschanged = null; };
    }
  };

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleMic = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Voice input not supported. Use Chrome or Edge."); return; }
    if (isListening) { recognitionRef.current?.stop(); setIsListening(false); return; }
    const rec = new SR();
    rec.lang = LANG_VOICE[detectLang(messages[messages.length - 1]?.content ?? "")] ?? "en-US";
    rec.continuous = true; rec.interimResults = true;
    rec.onstart  = () => setIsListening(true);
    rec.onend    = () => setIsListening(false);
    rec.onerror  = () => setIsListening(false);
    rec.onresult = (e: any) => {
      let t = ""; for (let i = e.resultIndex; i < e.results.length; i++) t += e.results[i][0].transcript;
      setInput(t.trim());
      if (e.results[e.results.length - 1].isFinal && t.trim()) { sendMessage(t.trim()); recognitionRef.current?.stop(); }
    };
    recognitionRef.current = rec; rec.start();
  };

  const handleGuideQuestion = (q: string) => { setGuideOpen(false); sendMessage(q); };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div dir="ltr" style={{ display: "flex", flexDirection: "row", height: "100dvh", width: "100vw", overflow: "hidden", background: "#f4f6f8", fontFamily: "'Poppins','Segoe UI',sans-serif" }}>

      {/* ═══ HISTORY SIDEBAR — push layout (no overlay) ═════════════════════ */}
      <div style={{ width: historyOpen ? 260 : 0, minWidth: 0, flexShrink: 0, height: "100%", overflow: "hidden", transition: "width 0.27s cubic-bezier(.4,0,.2,1)", background: "#fff", borderRight: "1px solid #e2e8f0" }}>
        {/* Inner content stays 260px wide so text doesn't wrap during animation */}
        <div style={{ width: 260, height: "100%", display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "14px 16px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: "linear-gradient(135deg,#059669,#047857)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ color: "white", fontWeight: "bold", fontSize: 17, fontFamily: "Georgia,serif" }}>ض</span>
              </div>
              <div>
                <p style={{ fontWeight: 700, fontSize: 13, color: "#0f172a", margin: 0 }}>ZiyaulHarmayn</p>
                <p style={{ fontSize: 10, color: "#94a3b8", margin: 0 }}>Chat History</p>
              </div>
            </div>
            <button onClick={() => setHistoryOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", padding: 4, color: "#94a3b8", borderRadius: 6 }}><X size={17} /></button>
          </div>
          <div style={{ padding: "10px 14px", flexShrink: 0 }}>
            <button onClick={newChat} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "9px 14px", borderRadius: 10, background: "linear-gradient(135deg,#059669,#047857)", color: "white", fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer", fontFamily: "'Poppins',sans-serif" }}>
              <Plus size={15} /> New Chat
            </button>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: "0 12px 12px" }}>
            <p style={{ fontSize: 10, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.1em", padding: "6px 10px 4px", margin: 0 }}>History</p>
            {sessions.map(s => (
              <div key={s.id} onClick={() => setActiveId(s.id)} style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 10px", borderRadius: 10, cursor: "pointer", marginBottom: 2, background: s.id === activeId ? "#ecfdf5" : "transparent", border: s.id === activeId ? "1px solid #bbf7d0" : "1px solid transparent" }}>
                <MessageSquare size={13} style={{ flexShrink: 0, color: s.id === activeId ? "#059669" : "#94a3b8" }} />
                <span style={{ fontSize: 12.5, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: s.id === activeId ? 600 : 400, color: s.id === activeId ? "#065f46" : "#475569" }}>{s.title}</span>
                <button onClick={e => deleteSession(s.id, e)} style={{ background: "none", border: "none", cursor: "pointer", padding: 2, color: "#cbd5e1", borderRadius: 4 }}><Trash2 size={11} /></button>
              </div>
            ))}
          </div>
          <div style={{ padding: "10px 16px", borderTop: "1px solid #f1f5f9", flexShrink: 0 }}>
            <p style={{ fontSize: 10.5, color: "#94a3b8", textAlign: "center", margin: 0 }}>Auto-detects your language</p>
          </div>
        </div>
      </div>

      {/* ═══ MAIN AREA (topbar + messages + input) ══════════════════════════ */}
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", height: "100%", overflow: "hidden", position: "relative" }}>

      {/* ═══ GUIDE PANEL — overlay on right ════════════════════════════════ */}
      {guideOpen && <div onClick={() => setGuideOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", zIndex: 200 }} />}
      <div style={{ position: "fixed", top: 0, right: 0, height: "100%", width: 290, zIndex: 201, background: "#fff", borderLeft: "1px solid #e2e8f0", transform: guideOpen ? "translateX(0)" : "translateX(100%)", transition: "transform 0.27s ease", display: "flex", flexDirection: "column", boxShadow: guideOpen ? "-6px 0 30px rgba(0,0,0,0.1)" : "none" }}>
        <div style={{ padding: "14px 16px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: "#dcfce7", display: "flex", alignItems: "center", justifyContent: "center" }}><Sparkles size={15} color="#059669" /></div>
            <div>
              <p style={{ fontWeight: 700, fontSize: 13, color: "#0f172a", margin: 0 }}>Guide Topics</p>
              <p style={{ fontSize: 10, color: "#94a3b8", margin: 0 }}>Tap a question to ask</p>
            </div>
          </div>
          <button onClick={() => setGuideOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", padding: 4, color: "#94a3b8" }}><X size={17} /></button>
        </div>

        {/* Scrollable accordion */}
        <div style={{ flex: 1, overflowY: "auto", padding: "10px 10px", display: "flex", flexDirection: "column", gap: 6 }}>
          {GUIDE_TOPICS.map((topic, i) => {
            const Icon = topic.icon;
            const isOpen = openTopic === i;
            return (
              <div key={i} style={{ borderRadius: 11, border: `1px solid ${isOpen ? "#bbf7d0" : "#e2e8f0"}`, overflow: "hidden", background: "#fff" }}>
                <button onClick={() => setOpenTopic(isOpen ? null : i)} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", background: isOpen ? "#f0fdf4" : "#fff", border: "none", cursor: "pointer", gap: 8, fontFamily: "'Poppins',sans-serif" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 7, background: "#dcfce7", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon size={14} color="#059669" /></div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: "#0f172a", textAlign: "left" }}>{topic.title}</span>
                  </div>
                  <ChevronRight size={13} color="#94a3b8" style={{ transition: "transform 0.2s", transform: isOpen ? "rotate(90deg)" : "rotate(0deg)", flexShrink: 0 }} />
                </button>
                {isOpen && (
                  <div style={{ borderTop: "1px solid #f1f5f9" }}>
                    {topic.questions.map(q => (
                      <button key={q} onClick={() => handleGuideQuestion(q)} style={{ width: "100%", textAlign: "left", padding: "8px 14px", borderTop: "1px solid #f8fafc", background: "#fafafa", border: "none", cursor: "pointer", fontSize: 12, color: "#475569", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, fontFamily: "'Poppins',sans-serif", transition: "background 0.15s" }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "#ecfdf5"; (e.currentTarget as HTMLElement).style.color = "#065f46"; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "#fafafa"; (e.currentTarget as HTMLElement).style.color = "#475569"; }}
                      >
                        <span style={{ flex: 1 }}>{q}</span>
                        <ChevronRight size={11} color="#cbd5e1" style={{ flexShrink: 0 }} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ padding: "10px 14px", borderTop: "1px solid #f1f5f9", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#f0fdf4", borderRadius: 9, padding: "8px 10px" }}>
            <BookOpen size={12} color="#059669" style={{ flexShrink: 0 }} />
            <p style={{ fontSize: 11, color: "#065f46", margin: 0, fontFamily: "'Poppins',sans-serif" }}>For complex rulings, consult your <strong>Muallim</strong></p>
          </div>
        </div>
      </div>

      {/* ═══ TOPBAR ═════════════════════════════════════════════════════════ */}
      <header style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "#fff", borderBottom: "1px solid #e2e8f0", flexShrink: 0, boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
        <button onClick={() => setHistoryOpen(p => !p)} style={{ width: 36, height: 36, borderRadius: 9, border: "none", background: historyOpen ? "#ecfdf5" : "#f8fafc", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: historyOpen ? "#059669" : "#64748b", flexShrink: 0 }} title="Chat History">
          <Menu size={18} />
        </button>
        <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#059669,#047857)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <span style={{ color: "white", fontWeight: "bold", fontSize: 14, fontFamily: "Georgia,serif" }}>ض</span>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontWeight: 700, fontSize: 14, color: "#0f172a", margin: 0, lineHeight: 1.2, fontFamily: "'Poppins',sans-serif" }}>ZiyaulHarmayn</p>
          <p style={{ fontSize: 11, color: "#94a3b8", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontFamily: "'Poppins',sans-serif" }}>{active?.title || "Hajj & Umrah AI Scholar"}</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "4px 10px", background: "#ecfdf5", borderRadius: 999, flexShrink: 0 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", display: "inline-block" }} />
          <span style={{ fontSize: 11, color: "#065f46", fontWeight: 600, fontFamily: "'Poppins',sans-serif" }}>Online</span>
        </div>
        <button onClick={() => setGuideOpen(p => !p)} style={{ width: 36, height: 36, borderRadius: 9, border: "none", background: guideOpen ? "#ecfdf5" : "#f8fafc", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: guideOpen ? "#059669" : "#64748b", flexShrink: 0 }} title="Guide Topics">
          <Sparkles size={16} />
        </button>
      </header>

      {/* ═══ MESSAGES ═══════════════════════════════════════════════════════ */}
      <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden" }}>
        <div style={{ maxWidth: 760, margin: "0 auto", padding: "20px 14px", display: "flex", flexDirection: "column", gap: 22 }}>
          {messages.map(msg => (
            <div key={msg.id} style={{ display: "flex", gap: 10, flexDirection: msg.role === "user" ? "row-reverse" : "row" }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", flexShrink: 0, background: msg.role === "bot" ? "linear-gradient(135deg,#059669,#047857)" : "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", marginTop: 2 }}>
                {msg.role === "bot"
                  ? <span style={{ color: "white", fontWeight: "bold", fontSize: 13, fontFamily: "Georgia,serif" }}>ض</span>
                  : <span style={{ color: "#64748b", fontSize: 11, fontWeight: 700 }}>U</span>}
              </div>
              <div style={{ maxWidth: "calc(100% - 50px)", display: "flex", flexDirection: "column", gap: 5, alignItems: msg.role === "user" ? "flex-end" : "flex-start" }}>
                <div style={{ padding: "11px 15px", wordBreak: "break-word", overflowWrap: "anywhere", borderRadius: 16, borderTopRightRadius: msg.role === "user" ? 4 : 16, borderTopLeftRadius: msg.role === "bot" ? 4 : 16, background: msg.role === "user" ? "linear-gradient(135deg,#059669,#047857)" : "#fff", border: msg.role === "bot" ? "1px solid #e2e8f0" : "none", boxShadow: msg.role === "bot" ? "0 2px 8px rgba(0,0,0,0.06)" : "0 2px 8px rgba(5,150,105,0.2)" }}>
                  {msg.role === "bot"
                    ? <RenderAnswer text={msg.content} />
                    : <p style={{ fontSize: 13.5, lineHeight: 1.6, margin: 0, color: "#fff", fontFamily: "'Poppins',sans-serif", direction: /[\u0600-\u06FF]/.test(msg.content) ? "rtl" : "ltr" }}>{msg.content}</p>
                  }
                </div>

                {/* Actions for bot messages */}
                {msg.role === "bot" && (
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <button onClick={() => speak(msg.content, msg.id)} style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 11px", borderRadius: 20, border: `1.5px solid ${speakingId === msg.id ? "#059669" : "#e2e8f0"}`, background: speakingId === msg.id ? "#ecfdf5" : "#f8fafc", cursor: "pointer", fontSize: 11.5, fontWeight: 500, color: speakingId === msg.id ? "#059669" : "#64748b", fontFamily: "'Poppins',sans-serif", transition: "all 0.15s" }}>
                      {speakingId === msg.id ? <><StopCircle size={12} /><span>Stop</span></> : <><Volume2 size={12} /><span>Listen</span></>}
                    </button>
                    <button onClick={() => copyText(msg.content, msg.id)} style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 11px", borderRadius: 20, border: `1.5px solid ${copiedId === msg.id ? "#3b82f6" : "#e2e8f0"}`, background: copiedId === msg.id ? "#eff6ff" : "#f8fafc", cursor: "pointer", fontSize: 11.5, fontWeight: 500, color: copiedId === msg.id ? "#3b82f6" : "#64748b", fontFamily: "'Poppins',sans-serif", transition: "all 0.15s" }}>
                      {copiedId === msg.id ? <><Check size={12} /><span>Copied!</span></> : <><Copy size={12} /><span>Copy</span></>}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <div style={{ display: "flex", gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#059669,#047857)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <span style={{ color: "white", fontWeight: "bold", fontSize: 13, fontFamily: "Georgia,serif" }}>ض</span>
              </div>
              <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, borderTopLeftRadius: 4, padding: "12px 16px", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
                <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
                  {[0,1,2].map(i => <span key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: "#94a3b8", display: "inline-block", animation: "zh_bounce 0.8s infinite", animationDelay: `${i*0.15}s` }} />)}
                </div>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      {/* ═══ INPUT BAR ══════════════════════════════════════════════════════ */}
      <div style={{ flexShrink: 0, background: "#fff", borderTop: "1px solid #e2e8f0", padding: "10px 14px", boxShadow: "0 -2px 10px rgba(0,0,0,0.04)" }}>
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <div dir="ltr" style={{ display: "flex", alignItems: "center", gap: 8, background: "#f8fafc", border: isListening ? "2px solid #ef4444" : "2px solid #e2e8f0", borderRadius: 14, padding: "6px 10px", transition: "border-color 0.2s" }}>
            <button onClick={toggleMic} style={{ width: 36, height: 36, borderRadius: 10, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: isListening ? "#ef4444" : "transparent", color: isListening ? "#fff" : "#94a3b8" }}>
              {isListening ? <MicOff size={16} /> : <Mic size={16} />}
            </button>
            <input
              ref={inputRef} type="text" value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
              placeholder={isListening ? "Listening... speak now" : "Ask about Hajj or Umrah..."}
              style={{ flex: 1, background: "transparent", border: "none", outline: "none", fontSize: 13.5, color: "#0f172a", padding: "4px 0", minWidth: 0, fontFamily: "'Poppins','Segoe UI',sans-serif" }}
            />
            <button onClick={() => sendMessage(input)} disabled={!input.trim() || isTyping} style={{ width: 36, height: 36, borderRadius: 10, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: !input.trim() || isTyping ? "#d1fae5" : "linear-gradient(135deg,#059669,#047857)", color: "#fff" }}>
              <Send size={15} />
            </button>
          </div>
          {isListening && (
            <p style={{ textAlign: "center", fontSize: 11, color: "#ef4444", marginTop: 5, display: "flex", alignItems: "center", justifyContent: "center", gap: 5, fontFamily: "'Poppins',sans-serif" }}>
              <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#ef4444", display: "inline-block", animation: "zh_pulse 1s infinite" }} />
              Listening — speak clearly
            </p>
          )}
          <p style={{ textAlign: "center", fontSize: 10.5, color: "#94a3b8", marginTop: 5, fontFamily: "'Poppins',sans-serif" }}>
            English · اردو · العربية · Roman Urdu — auto-detected
          </p>
        </div>
      </div>

      <style>{`
        @keyframes zh_bounce { 0%,100%{transform:translateY(0);opacity:.4} 50%{transform:translateY(-4px);opacity:1} }
        @keyframes zh_pulse  { 0%,100%{opacity:1} 50%{opacity:.3} }
      `}</style>
      </div>
    </div>
  );
};

export default ChatScreen;
