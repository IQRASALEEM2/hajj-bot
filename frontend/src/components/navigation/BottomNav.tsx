import { MessageCircle, Grid, User } from "lucide-react";

type Screen = "splash" | "chat" | "quick" | "profile";

interface BottomNavProps {
  current: Screen;
  onNavigate: (s: Screen) => void;
  lang?: "ur" | "en" | "ar";
}

const LABELS = {
  ur: { chat: "چیٹ", quick: "رہنمائی", profile: "معلومات" },
  en: { chat: "Chat", quick: "Guide", profile: "About" },
  ar: { chat: "محادثة", quick: "الدليل", profile: "عن" },
};

const BottomNav = ({ current, onNavigate, lang = "ur" }: BottomNavProps) => {
  const L = LABELS[lang];

  const tabs = [
    { key: "chat" as Screen, icon: MessageCircle, label: L.chat },
    { key: "quick" as Screen, icon: Grid, label: L.quick },
    { key: "profile" as Screen, icon: User, label: L.profile },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-card/95 backdrop-blur-sm border-t border-border">
      <div className="flex">
        {tabs.map(({ key, icon: Icon, label }) => {
          const active = current === key;
          return (
            <button
              key={key}
              onClick={() => onNavigate(key)}
              className={`flex-1 flex flex-col items-center py-2.5 gap-1 transition-colors ${
                active ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? "stroke-[2.5]" : ""}`} />
              <span className="text-[10px] font-medium">{label}</span>
              {active && <div className="absolute bottom-0 w-8 h-0.5 bg-primary rounded-full" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
