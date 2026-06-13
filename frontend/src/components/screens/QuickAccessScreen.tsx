import { useState } from "react";
import { ArrowLeft, ChevronRight, BookOpen, MapPin, Calendar, HelpCircle, Star, Heart } from "lucide-react";

type Language = "en" | "ur" | "ar";

interface QuickAccessScreenProps {
  onBack: () => void;
  onAskQuestion: (q: string) => void;
}

const TOPICS: Record<Language, { icon: any; title: string; questions: string[] }[]> = {
  ur: [
    {
      icon: BookOpen,
      title: "حج کے ارکان و فرائض",
      questions: [
        "حج کے ارکان کیا ہیں؟",
        "حج کے واجبات کیا ہیں؟",
        "حج کی شرائط کیا ہیں؟",
        "حج کتنی قسم کا ہے؟",
      ],
    },
    {
      icon: MapPin,
      title: "مناسک حج",
      questions: [
        "احرام کیسے باندھیں؟",
        "عرفات کا وقوف کب ہوتا ہے؟",
        "رمی جمرات کا طریقہ؟",
        "طواف کا طریقہ کیا ہے؟",
      ],
    },
    {
      icon: Star,
      title: "عمرہ کی معلومات",
      questions: [
        "عمرہ کا مکمل طریقہ؟",
        "عمرہ کے ارکان کیا ہیں؟",
        "سعی کا طریقہ کیا ہے؟",
        "عمرہ میں حلق یا قصر؟",
      ],
    },
    {
      icon: Calendar,
      title: "ایام حج",
      questions: [
        "8 ذوالحجہ کو کیا کرنا ہے؟",
        "9 ذوالحجہ کو کیا کرنا ہے؟",
        "10 ذوالحجہ کو کیا کرنا ہے؟",
        "مزدلفہ میں کیا کریں؟",
      ],
    },
    {
      icon: HelpCircle,
      title: "مسائل و احکام",
      questions: [
        "حائضہ عورت طواف کر سکتی ہے؟",
        "عورت محرم کے بغیر حج کر سکتی ہے؟",
        "احرام کی پابندیاں کیا ہیں؟",
        "حج بدل کیا ہے؟",
      ],
    },
    {
      icon: Heart,
      title: "زیارات",
      questions: [
        "مدینہ منورہ کی زیارت کا طریقہ؟",
        "مسجد قبا کی فضیلت؟",
        "زمزم پانی پینے کا طریقہ؟",
        "حجر اسود کیا ہے؟",
      ],
    },
  ],
  en: [
    {
      icon: BookOpen,
      title: "Pillars & Obligations of Hajj",
      questions: [
        "What are the pillars of Hajj?",
        "What are the obligations of Hajj?",
        "What are the conditions of Hajj?",
        "How many types of Hajj are there?",
      ],
    },
    {
      icon: MapPin,
      title: "Hajj Rituals",
      questions: [
        "How to wear Ihram?",
        "When is Wuquf at Arafat?",
        "How to perform Rami Jamarat?",
        "How to perform Tawaf?",
      ],
    },
    {
      icon: Star,
      title: "Umrah Guide",
      questions: [
        "Complete method of Umrah?",
        "What are the pillars of Umrah?",
        "How to perform Sa'i?",
        "Halq or Qasr in Umrah?",
      ],
    },
    {
      icon: Calendar,
      title: "Days of Hajj",
      questions: [
        "What to do on 8 Dhul Hijja?",
        "What to do on 9 Dhul Hijja?",
        "What to do on 10 Dhul Hijja?",
        "What to do in Muzdalifa?",
      ],
    },
    {
      icon: HelpCircle,
      title: "Rulings & Issues",
      questions: [
        "Can a menstruating woman do Tawaf?",
        "Can a woman go Hajj without Mahram?",
        "What are Ihram restrictions?",
        "What is Hajj Badal?",
      ],
    },
    {
      icon: Heart,
      title: "Ziyarat",
      questions: [
        "How to visit Madina Munawwarah?",
        "Virtue of Masjid Quba?",
        "How to drink Zamzam water?",
        "What is Hajar al-Aswad?",
      ],
    },
  ],
  ar: [
    {
      icon: BookOpen,
      title: "أركان وواجبات الحج",
      questions: [
        "ما هي أركان الحج؟",
        "ما هي واجبات الحج؟",
        "ما هي شروط الحج؟",
        "كم أنواع الحج؟",
      ],
    },
    {
      icon: MapPin,
      title: "مناسك الحج",
      questions: [
        "كيف تلبس الإحرام؟",
        "متى يكون الوقوف بعرفة؟",
        "كيف ترمي الجمرات؟",
        "كيف تؤدي الطواف؟",
      ],
    },
    {
      icon: Star,
      title: "دليل العمرة",
      questions: [
        "الطريقة الكاملة للعمرة؟",
        "ما هي أركان العمرة؟",
        "كيف تؤدي السعي؟",
        "الحلق أم القصر في العمرة؟",
      ],
    },
    {
      icon: Calendar,
      title: "أيام الحج",
      questions: [
        "ماذا تفعل في 8 ذي الحجة؟",
        "ماذا تفعل في 9 ذي الحجة؟",
        "ماذا تفعل في 10 ذي الحجة؟",
        "ماذا تفعل في المزدلفة؟",
      ],
    },
    {
      icon: HelpCircle,
      title: "الأحكام والمسائل",
      questions: [
        "هل تطوف الحائض؟",
        "هل تحج المرأة بلا محرم؟",
        "ما محظورات الإحرام؟",
        "ما هو حج البدل؟",
      ],
    },
    {
      icon: Heart,
      title: "الزيارات",
      questions: [
        "كيف تزور المدينة المنورة؟",
        "فضل المسجد النبوي؟",
        "كيف تشرب ماء زمزم؟",
        "ما هو الحجر الأسود؟",
      ],
    },
  ],
};

const QuickAccessScreen = ({ onBack, onAskQuestion }: QuickAccessScreenProps) => {
  const [lang, setLang] = useState<Language>("ur");
  const [expanded, setExpanded] = useState<number | null>(0);
  const isRtl = lang === "ur" || lang === "ar";

  const toggle = (i: number) => setExpanded(expanded === i ? null : i);

  return (
    <div className="min-h-screen flex flex-col bg-background" dir={isRtl ? "rtl" : "ltr"}>
      {/* Header */}
      <header className="sticky top-0 z-20 bg-card/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-bold text-foreground text-base">
                {lang === "ur" ? "فوری رہنمائی" : lang === "ar" ? "الوصول السريع" : "Quick Access"}
              </h1>
              <p className="text-xs text-muted-foreground">
                {lang === "ur" ? "موضوع منتخب کریں" : lang === "ar" ? "اختر موضوعاً" : "Select a topic"}
              </p>
            </div>
          </div>
          {/* lang switcher */}
          <div className="flex gap-1">
            {(["ur", "en", "ar"] as Language[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                  lang === l ? "bg-primary text-white" : "bg-muted text-muted-foreground hover:bg-primary/10"
                }`}
              >
                {l === "ur" ? "اردو" : l === "en" ? "EN" : "عر"}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Topics accordion */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 scroll-hide">
        {TOPICS[lang].map((topic, i) => {
          const Icon = topic.icon;
          const isOpen = expanded === i;
          return (
            <div key={i} className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
              <button
                onClick={() => toggle(i)}
                className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="font-semibold text-sm text-foreground">{topic.title}</span>
                </div>
                <ChevronRight
                  className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${isOpen ? "rotate-90" : ""}`}
                />
              </button>

              {isOpen && (
                <div className="border-t border-border divide-y divide-border">
                  {topic.questions.map((q) => (
                    <button
                      key={q}
                      onClick={() => onAskQuestion(q)}
                      className="w-full text-right px-4 py-3 text-sm text-foreground hover:bg-primary/5 hover:text-primary transition-colors flex items-center justify-between gap-2"
                      dir={isRtl ? "rtl" : "ltr"}
                    >
                      <span className="flex-1 text-start">{q}</span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom hint */}
      <div className="px-4 py-4 border-t border-border bg-card/50">
        <p className="text-center text-xs text-muted-foreground">
          {lang === "ur"
            ? "کسی سوال پر کلک کریں — براہ راست جواب ملے گا"
            : lang === "ar"
            ? "انقر على سؤال للحصول على إجابة فورية"
            : "Tap a question to get an instant answer"}
        </p>
      </div>
    </div>
  );
};

export default QuickAccessScreen;
