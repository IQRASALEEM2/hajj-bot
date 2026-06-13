import { BookOpen, Star, MapPin } from "lucide-react";

interface SplashScreenProps {
  onGetStarted: () => void;
}

const SplashScreen = ({ onGetStarted }: SplashScreenProps) => {
  return (
    <div className="w-full h-full bg-gradient-to-b from-primary/10 via-background to-background overflow-y-auto lg:overflow-hidden">
      {/* Mobile/Tablet Layout (lg: hidden) */}
      <div className="lg:hidden w-full min-h-screen flex flex-col items-center justify-start px-4 py-6 md:px-6 md:py-10">
        {/* Top decorative */}
        <div className="flex gap-2 text-primary/40 mb-3 md:mb-4">
          <Star className="w-3 h-3 md:w-4 md:h-4 fill-current" />
          <Star className="w-4 h-4 md:w-5 md:h-5 fill-current" />
          <Star className="w-3 h-3 md:w-4 md:h-4 fill-current" />
        </div>

        {/* App Icon */}
        <div className="relative mb-3 md:mb-4">
          <div className="w-20 h-20 md:w-24 md:h-24 rounded-3xl bg-primary flex items-center justify-center shadow-2xl shadow-primary/30">
            <span className="text-3xl md:text-4xl text-white font-bold" style={{ fontFamily: "serif" }}>
              ض
            </span>
          </div>
          <div className="absolute -bottom-2 -right-2 w-7 h-7 md:w-8 md:h-8 bg-yellow-500 rounded-full flex items-center justify-center shadow-lg">
            <Star className="w-3 h-3 md:w-4 md:h-4 text-white fill-current" />
          </div>
        </div>

        {/* Title and Subtitle */}
        <div className="space-y-1 md:space-y-2 text-center mb-4 md:mb-5">
          <h1 className="text-xl md:text-2xl font-bold text-foreground tracking-tight">
            ضیاء الحرمین
          </h1>
          <p className="text-sm md:text-base text-primary font-semibold" dir="ltr">
            ZiyaulHarmayn
          </p>
          <p className="text-xs md:text-sm text-muted-foreground leading-relaxed px-2">
            Your trusted guide for Hajj & Umrah — Ask questions in Urdu, English, or Arabic
          </p>
        </div>

        {/* Features */}
        <div className="w-full space-y-2 md:space-y-3 mb-4 md:mb-5">
          {[
            { icon: BookOpen, text: "Authentic Hajj & Umrah rulings" },
            { icon: MapPin,   text: "Step-by-step ritual guidance" },
            { icon: Star,     text: "3 languages: Urdu • English • Arabic" },
          ].map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-3 bg-card border border-border rounded-xl px-3 md:px-4 py-2 md:py-3 shadow-sm"
            >
              <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Icon className="w-3 h-3 md:w-4 md:h-4 text-primary" />
              </div>
              <p className="text-xs md:text-sm text-foreground font-medium">{text}</p>
            </div>
          ))}
        </div>

        {/* Quranic ayah */}
        <div className="bg-primary/8 border border-primary/20 rounded-2xl px-4 md:px-5 py-3 md:py-4 w-full text-center mb-6 md:mb-8">
          <p className="text-xs md:text-sm text-primary font-semibold leading-loose" dir="rtl">
            وَأَتِمُّوا الْحَجَّ وَالْعُمْرَةَ لِلَّهِ
          </p>
          <p className="text-xs text-muted-foreground mt-1">(البقرة: 196)</p>
        </div>

        {/* CTA Button */}
        <div className="w-full space-y-2">
          <button
            onClick={onGetStarted}
            className="w-full h-11 md:h-12 bg-primary text-white rounded-2xl font-semibold text-sm md:text-base shadow-lg shadow-primary/30 hover:bg-primary/90 active:scale-95 transition-all"
          >
            شروع کریں — Get Started
          </button>
          <p className="text-center text-xs text-muted-foreground">
            Ask any Hajj or Umrah question
          </p>
        </div>
      </div>

      {/* Desktop Layout - 2 Columns (hidden on lg and below) */}
      <div className="hidden lg:grid grid-cols-2 gap-0 w-full h-screen">
        {/* Left Column - Main Content */}
        <div className="flex flex-col items-center justify-center px-12 py-16 bg-gradient-to-b from-primary/10 via-background to-background overflow-hidden">
          <div className="flex flex-col items-center justify-center gap-8 max-w-md">
            {/* App Icon */}
            <div className="relative">
              <div className="w-32 h-32 rounded-3xl bg-primary flex items-center justify-center shadow-2xl shadow-primary/30">
                <span className="text-6xl text-white font-bold" style={{ fontFamily: "serif" }}>
                  ض
                </span>
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center shadow-lg">
                <Star className="w-5 h-5 text-white fill-current" />
              </div>
            </div>

            {/* Title and Description */}
            <div className="space-y-3 text-center">
              <h1 className="text-4xl font-bold text-foreground tracking-tight">
                ضیاء الحرمین
              </h1>
              <p className="text-xl text-primary font-semibold" dir="ltr">
                ZiyaulHarmayn
              </p>
              <p className="text-base text-muted-foreground leading-relaxed">
                Your trusted guide for Hajj & Umrah — Ask questions in Urdu, English, or Arabic
              </p>
            </div>

            {/* CTA Button */}
            <button
              onClick={onGetStarted}
              className="w-full h-14 bg-primary text-white rounded-2xl font-semibold text-base shadow-lg shadow-primary/30 hover:bg-primary/90 active:scale-95 transition-all mt-4"
            >
              شروع کریں — Get Started
            </button>
          </div>
        </div>

        {/* Right Column - Features and Info */}
        <div className="flex flex-col items-center justify-center px-12 py-16 bg-background overflow-hidden">
          <div className="flex flex-col gap-8 max-w-md">
            {/* Features */}
            <div className="space-y-4">
              {[
                { icon: BookOpen, text: "Authentic Hajj & Umrah rulings" },
                { icon: MapPin,   text: "Step-by-step ritual guidance" },
                { icon: Star,     text: "3 languages: Urdu • English • Arabic" },
              ].map(({ icon: Icon, text }) => (
                <div
                  key={text}
                  className="flex items-center gap-4 bg-card border border-border rounded-xl px-5 py-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <p className="text-base text-foreground font-medium">{text}</p>
                </div>
              ))}
            </div>

            {/* Quranic ayah */}
            <div className="bg-primary/8 border border-primary/20 rounded-2xl px-6 py-5 text-center">
              <p className="text-base text-primary font-semibold leading-loose" dir="rtl">
                وَأَتِمُّوا الْحَجَّ وَالْعُمْرَةَ لِلَّهِ
              </p>
              <p className="text-sm text-muted-foreground mt-2">(البقرة: 196)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
