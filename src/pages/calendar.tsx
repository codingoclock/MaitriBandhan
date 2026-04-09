import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { CalendarDays, ChevronLeft, ChevronRight, Baby, Heart, AlertCircle, CheckCircle2 } from 'lucide-react';
import { usePersonalization } from '@/lib/usePersonalization';

interface WeekInfo {
  week: number;
  titleHi: string;
  titleEn: string;
  descHi: string;
  descEn: string;
  tipHi: string;
  tipEn: string;
  alertLevel: 'green' | 'yellow' | 'red';
  alertHi: string;
  alertEn: string;
}

const WEEK_DATA: WeekInfo[] = [
  { week: 4, titleHi: 'सप्ताह 4 — हृदय की धड़कन', titleEn: 'Week 4 — Heartbeat', descHi: 'शिशु का हृदय धड़कना शुरू होता है। आकार एक खसखस के दाने जितना।', descEn: 'Baby\'s heart starts beating. Size of a poppy seed.', tipHi: 'फोलिक एसिड की गोली रोज लें।', tipEn: 'Take folic acid tablet daily.', alertLevel: 'green', alertHi: 'सामान्य — कोई चिंता नहीं', alertEn: 'Normal — no concerns' },
  { week: 8, titleHi: 'सप्ताह 8 — अंग विकास', titleEn: 'Week 8 — Organ Development', descHi: 'सभी प्रमुख अंग बनने लगते हैं। मतली सामान्य है।', descEn: 'All major organs begin forming. Nausea is normal.', tipHi: 'छोटे-छोटे भोजन लें, अदरक की चाय पिएं।', tipEn: 'Eat small meals, drink ginger tea.', alertLevel: 'green', alertHi: 'पहली तिमाही जाँच करवाएं', alertEn: 'Get first trimester checkup' },
  { week: 12, titleHi: 'सप्ताह 12 — पहली तिमाही पूरी', titleEn: 'Week 12 — First Trimester Complete', descHi: 'बड़ा मील का पत्थर! मतली कम होने लगती है।', descEn: 'Big milestone! Nausea starts reducing.', tipHi: 'NT स्कैन और ब्लड टेस्ट करवाएं।', tipEn: 'Get NT scan and blood tests done.', alertLevel: 'yellow', alertHi: 'NT स्कैन जरूरी है', alertEn: 'NT scan is important' },
  { week: 16, titleHi: 'सप्ताह 16 — हलचल शुरू', titleEn: 'Week 16 — Movement Begins', descHi: 'शिशु की हलचल महसूस होने लगती है। आकार एक नींबू जितना।', descEn: 'You may start feeling baby movements. Size of a lemon.', tipHi: 'आयरन और कैल्शियम की गोलियां लें।', tipEn: 'Take iron and calcium supplements.', alertLevel: 'green', alertHi: 'नियमित जाँच जारी रखें', alertEn: 'Continue regular checkups' },
  { week: 20, titleHi: 'सप्ताह 20 — अल्ट्रासाउंड', titleEn: 'Week 20 — Anatomy Scan', descHi: 'आधी गर्भावस्था पूरी! विस्तृत अल्ट्रासाउंड का समय।', descEn: 'Halfway through! Time for detailed ultrasound.', tipHi: 'एनाटॉमी स्कैन करवाएं — सब ठीक है जानें।', tipEn: 'Get anatomy scan — know everything is fine.', alertLevel: 'yellow', alertHi: 'एनाटॉमी स्कैन जरूरी है', alertEn: 'Anatomy scan is important' },
  { week: 24, titleHi: 'सप्ताह 24 — व्यवहार्यता', titleEn: 'Week 24 — Viability', descHi: 'शिशु अब बाहर जीवित रह सकता है। आकार एक मक्के जितना।', descEn: 'Baby can now survive outside. Size of a corn cob.', tipHi: 'ग्लूकोज टेस्ट करवाएं — मधुमेह जाँच।', tipEn: 'Get glucose test — diabetes screening.', alertLevel: 'yellow', alertHi: 'ग्लूकोज टेस्ट करवाएं', alertEn: 'Get glucose test done' },
  { week: 28, titleHi: 'सप्ताह 28 — तीसरी तिमाही', titleEn: 'Week 28 — Third Trimester', descHi: 'तीसरी तिमाही शुरू! शिशु की आँखें खुलने लगती हैं।', descEn: 'Third trimester begins! Baby\'s eyes start opening.', tipHi: 'अस्पताल की व्यवस्था शुरू करें।', tipEn: 'Start planning hospital arrangements.', alertLevel: 'green', alertHi: 'हर 2 हफ्ते में जाँच', alertEn: 'Checkup every 2 weeks' },
  { week: 32, titleHi: 'सप्ताह 32 — तेज विकास', titleEn: 'Week 32 — Rapid Growth', descHi: 'शिशु तेजी से वजन बढ़ा रहा है। आकार एक नारियल जितना।', descEn: 'Baby is gaining weight rapidly. Size of a coconut.', tipHi: 'पर्याप्त आराम करें, भारी काम से बचें।', tipEn: 'Rest adequately, avoid heavy work.', alertLevel: 'yellow', alertHi: 'हर हफ्ते जाँच शुरू करें', alertEn: 'Start weekly checkups' },
  { week: 36, titleHi: 'सप्ताह 36 — प्रसव की तैयारी', titleEn: 'Week 36 — Birth Preparation', descHi: 'शिशु नीचे आने लगता है। प्रसव कभी भी हो सकता है।', descEn: 'Baby starts moving down. Labor can happen anytime.', tipHi: 'अस्पताल का बैग तैयार रखें।', tipEn: 'Keep hospital bag ready.', alertLevel: 'red', alertHi: 'प्रसव के लक्षण पहचानें', alertEn: 'Know signs of labor' },
  { week: 40, titleHi: 'सप्ताह 40 — प्रसव', titleEn: 'Week 40 — Delivery', descHi: 'शिशु आने के लिए पूरी तरह तैयार है! आप तैयार हैं।', descEn: 'Baby is fully ready to arrive! You are ready.', tipHi: 'शांत रहें, डॉक्टर के निर्देश मानें।', tipEn: 'Stay calm, follow doctor\'s instructions.', alertLevel: 'red', alertHi: 'अस्पताल जाने के लिए तैयार रहें', alertEn: 'Be ready to go to hospital' },
];

const ALERT_COLORS = {
  green: { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', icon: CheckCircle2 },
  yellow: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', icon: AlertCircle },
  red: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', icon: AlertCircle },
};

export default function CalendarPage() {
  const { i18n } = useTranslation();
  const isHindi = i18n.language === 'hi';
  const { pregnancyMonth } = usePersonalization();

  // Convert pregnancy month to approximate week
  const defaultWeekIndex = pregnancyMonth
    ? Math.min(Math.floor((pregnancyMonth - 1) * 10 / 9), WEEK_DATA.length - 1)
    : 0;

  const [selectedIndex, setSelectedIndex] = useState(defaultWeekIndex);

  useEffect(() => {
    setSelectedIndex(defaultWeekIndex);
  }, [defaultWeekIndex]);

  const current = WEEK_DATA[selectedIndex];
  const AlertIcon = ALERT_COLORS[current.alertLevel].icon;

  return (
    <>
      <title>{isHindi ? 'गर्भावस्था कैलेंडर' : 'Pregnancy Calendar'} — MaitriBandhan</title>
      <meta name="description" content="Week-by-week pregnancy tracking calendar with insights and reminders." />

      <div className="min-h-screen" style={{ background: '#FFF5F7' }}>
        {/* Header */}
        <div className="bg-white border-b border-border px-4 py-5 shadow-sm">
          <div className="container mx-auto max-w-3xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <CalendarDays size={20} className="text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                  {isHindi ? 'गर्भावस्था कैलेंडर' : 'Pregnancy Calendar'}
                </h1>
                <p className="text-sm text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                  {isHindi ? 'सप्ताह-दर-सप्ताह जानकारी' : 'Week-by-week insights'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-3xl px-4 py-6">
          {/* Week navigator */}
          <div className="bg-white rounded-3xl border border-border shadow-sm p-4 mb-5">
            <div className="flex items-center justify-between mb-3">
              <button
                onClick={() => setSelectedIndex(i => Math.max(0, i - 1))}
                disabled={selectedIndex === 0}
                className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center disabled:opacity-30 hover:bg-primary/10 transition-colors"
              >
                <ChevronLeft size={18} />
              </button>
              <div className="text-center">
                <p className="text-lg font-bold text-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                  {isHindi ? current.titleHi : current.titleEn}
                </p>
                <p className="text-xs text-muted-foreground">
                  {isHindi ? `सप्ताह ${current.week} / ४०` : `Week ${current.week} / 40`}
                </p>
              </div>
              <button
                onClick={() => setSelectedIndex(i => Math.min(WEEK_DATA.length - 1, i + 1))}
                disabled={selectedIndex === WEEK_DATA.length - 1}
                className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center disabled:opacity-30 hover:bg-primary/10 transition-colors"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-primary"
                initial={{ width: 0 }}
                animate={{ width: `${(current.week / 40) * 100}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
            <p className="text-xs text-muted-foreground text-right mt-1">
              {Math.round((current.week / 40) * 100)}% {isHindi ? 'पूर्ण' : 'complete'}
            </p>
          </div>

          {/* Week selector dots */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-5 justify-center flex-wrap">
            {WEEK_DATA.map((w, i) => (
              <button
                key={w.week}
                onClick={() => setSelectedIndex(i)}
                className={`shrink-0 w-10 h-10 rounded-xl text-xs font-bold transition-all ${
                  i === selectedIndex
                    ? 'bg-primary text-white shadow-md scale-110'
                    : 'bg-white border border-border text-muted-foreground hover:border-primary/40'
                }`}
                style={{ fontFamily: "'Poppins', sans-serif" }}
              >
                {w.week}
              </button>
            ))}
          </div>

          {/* Main content card */}
          <motion.div
            key={selectedIndex}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="space-y-4"
          >
            {/* Description */}
            <div className="bg-white rounded-3xl border border-border shadow-sm p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <Baby size={22} className="text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                    {isHindi ? 'शिशु का विकास' : 'Baby Development'}
                  </p>
                  <p className="text-sm font-bold text-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                    {isHindi ? `सप्ताह ${current.week}` : `Week ${current.week}`}
                  </p>
                </div>
              </div>
              <p className="text-sm text-foreground leading-relaxed" style={{ fontFamily: "'Hind', sans-serif" }}>
                {isHindi ? current.descHi : current.descEn}
              </p>
            </div>

            {/* Tip */}
            <div className="bg-amber-50 rounded-3xl border border-amber-200 p-5">
              <div className="flex items-start gap-3">
                <Heart size={18} className="text-amber-600 mt-0.5 shrink-0 fill-amber-200" />
                <div>
                  <p className="text-xs font-bold text-amber-700 uppercase tracking-wide mb-1">
                    {isHindi ? 'आज की सलाह' : "Today's Tip"}
                  </p>
                  <p className="text-sm text-amber-800 leading-relaxed" style={{ fontFamily: "'Hind', sans-serif" }}>
                    {isHindi ? current.tipHi : current.tipEn}
                  </p>
                </div>
              </div>
            </div>

            {/* Alert */}
            <div className={`rounded-3xl border p-5 ${ALERT_COLORS[current.alertLevel].bg} ${ALERT_COLORS[current.alertLevel].border}`}>
              <div className="flex items-start gap-3">
                <AlertIcon size={18} className={`${ALERT_COLORS[current.alertLevel].text} mt-0.5 shrink-0`} />
                <div>
                  <p className={`text-xs font-bold uppercase tracking-wide mb-1 ${ALERT_COLORS[current.alertLevel].text}`}>
                    {current.alertLevel === 'green'
                      ? (isHindi ? 'सामान्य' : 'Normal')
                      : current.alertLevel === 'yellow'
                      ? (isHindi ? 'ध्यान दें' : 'Attention')
                      : (isHindi ? 'जरूरी' : 'Important')}
                  </p>
                  <p className={`text-sm leading-relaxed ${ALERT_COLORS[current.alertLevel].text}`} style={{ fontFamily: "'Hind', sans-serif" }}>
                    {isHindi ? current.alertHi : current.alertEn}
                  </p>
                </div>
              </div>
            </div>

            {/* Current month indicator */}
            {pregnancyMonth && (
              <div className="bg-pink-50 rounded-3xl border border-pink-200 p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Baby size={18} className="text-primary" />
                </div>
                <p className="text-sm text-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                  {isHindi
                    ? `आप अभी महीना ${pregnancyMonth} में हैं — लगभग सप्ताह ${pregnancyMonth * 4 - 2} के आसपास।`
                    : `You are currently in month ${pregnancyMonth} — approximately around week ${pregnancyMonth * 4 - 2}.`}
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </>
  );
}
