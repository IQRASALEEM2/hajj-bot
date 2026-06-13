import { ArrowLeft, Info, BookOpen, Star, Shield, Mail, ChevronRight } from "lucide-react";

interface ProfileScreenProps {
  onBack: () => void;
}

const ProfileScreen = ({ onBack }: ProfileScreenProps) => {
  return (
    <div className="min-h-screen flex flex-col bg-background" dir="ltr">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-card/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center gap-3 px-4 py-3">
          <button
            onClick={onBack}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-bold text-foreground text-base">About App</h1>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5">

        {/* App card */}
        <div className="bg-card border border-border rounded-2xl p-5 text-center shadow-sm">
          <div className="w-20 h-20 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-3 shadow-lg shadow-primary/20">
            <span className="text-4xl text-white font-bold" style={{ fontFamily: "serif" }}>ض</span>
          </div>
          <h2 className="text-xl font-bold text-foreground">ZiyaulHarmayn</h2>
          <p className="text-sm text-muted-foreground mt-1">Your trusted Hajj & Umrah guide powered by Islamic rulings</p>
          <span className="inline-block mt-2 px-3 py-1 bg-primary/10 text-primary text-xs rounded-full font-medium">
            Version 2.0
          </span>
        </div>

        {/* Features */}
        <div className="bg-card border border-border rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-semibold text-muted-foreground mb-3 flex items-center gap-1">
            <Star className="w-3.5 h-3.5" /> Features
          </p>
          <div className="space-y-2.5">
            {[
              "Complete Hajj & Umrah rulings",
              "Q&A in Urdu, English & Arabic — auto-detected",
              "Text-to-speech for answers",
              "Quick access topic guide",
              "Offline catalog answers",
            ].map((f) => (
              <div key={f} className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-green-600 text-xs">✓</span>
                </div>
                <span className="text-sm text-foreground">{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* About */}
        <div className="bg-card border border-border rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5" /> About the App
          </p>
          <p className="text-sm text-foreground leading-relaxed">
            ZiyaulHarmayn is an Islamic guidance app that provides rulings on Hajj and Umrah based on the Quran, Hadith, and authentic Fiqh books. Ask questions in Urdu, English, or Arabic — the app automatically detects your language and responds accordingly.
          </p>
        </div>

        {/* Disclaimer */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-yellow-700 mb-1 flex items-center gap-1">
            <Shield className="w-3.5 h-3.5" /> Important Note
          </p>
          <p className="text-sm text-yellow-800 leading-relaxed">
            This app is for guidance purposes. For complex issues, please consult a qualified Islamic scholar (Muallim).
          </p>
        </div>

        {/* Links */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
          {[
            { icon: Mail, label: "Contact Us" },
            { icon: Info, label: "Privacy Policy" },
          ].map(({ icon: Icon, label }) => (
            <button
              key={label}
              className="w-full flex items-center justify-between px-4 py-3.5 border-b last:border-0 border-border hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Icon className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-foreground">{label}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
          ))}
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground pb-4">
          © 2025 ZiyaulHarmayn • Made with ♥ for Hujjaj
        </p>
      </div>
    </div>
  );
};

export default ProfileScreen;
