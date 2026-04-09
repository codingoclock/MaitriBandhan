import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { usePersonalization } from '@/lib/usePersonalization';
import { Sparkles, Baby } from 'lucide-react';

const DAILY_TIPS_HI: Record<number, string[]> = {
  1: ['आज फोलिक एसिड की गोली लेना न भूलें।', 'खूब पानी पिएं — कम से कम 8 गिलास।', 'हल्की सैर करें — 20 मिनट काफी है।'],
  2: ['मतली हो तो अदरक की चाय पिएं।', 'छोटे-छोटे भोजन दिन में 5-6 बार लें।', 'आराम करें — शरीर बहुत काम कर रहा है।'],
  3: ['पहली तिमाही खत्म होने वाली है — बधाई!', 'डॉक्टर से अगली जाँच की तारीख लें।', 'दाल और हरी सब्जियां जरूर खाएं।'],
  4: ['आज दूध और दही जरूर लें।', 'पेट के बल न सोएं — बाईं करवट सोना बेहतर है।', 'हल्का योग या स्ट्रेचिंग करें।'],
  5: ['शिशु की हलचल महसूस हो तो डायरी में नोट करें।', 'आयरन की गोली लेना न भूलें।', 'ताजे फल खाएं — विटामिन C जरूरी है।'],
  6: ['शिशु से बात करें — वो सुन सकता है!', 'पीठ दर्द हो तो गर्म सेंक लें।', 'कैल्शियम के लिए दूध और पनीर खाएं।'],
  7: ['अस्पताल की व्यवस्था करना शुरू करें।', 'प्रसव के लक्षण जानें और याद रखें।', 'भारी काम से बचें — आराम जरूरी है।'],
  8: ['बैग तैयार रखें — अस्पताल के लिए।', 'नियमित जाँच करवाएं — हर 2 हफ्ते में।', 'पर्याप्त नींद लें — कम से कम 8 घंटे।'],
  9: ['प्रसव के लक्षण: पानी टूटना, दर्द, रक्तस्राव।', 'अस्पताल का नंबर हमेशा पास रखें।', 'शांत रहें — आप तैयार हैं!'],
};

const DAILY_TIPS_EN: Record<number, string[]> = {
  1: ['Don\'t forget your folic acid tablet today.', 'Drink plenty of water — at least 8 glasses.', 'Take a light walk — 20 minutes is enough.'],
  2: ['Try ginger tea if you feel nauseous.', 'Eat 5-6 small meals throughout the day.', 'Rest — your body is working very hard.'],
  3: ['First trimester is almost over — congratulations!', 'Schedule your next checkup with your doctor.', 'Eat lentils and green vegetables daily.'],
  4: ['Have milk and curd today.', 'Don\'t sleep on your stomach — left side is best.', 'Try light yoga or stretching.'],
  5: ['Note baby movements in a diary.', 'Don\'t forget your iron supplement.', 'Eat fresh fruits — Vitamin C is important.'],
  6: ['Talk to your baby — they can hear you!', 'Use a warm compress for back pain.', 'Eat milk and paneer for calcium.'],
  7: ['Start planning your hospital arrangements.', 'Learn and remember signs of labor.', 'Avoid heavy work — rest is important.'],
  8: ['Keep your hospital bag ready.', 'Get regular checkups — every 2 weeks.', 'Get enough sleep — at least 8 hours.'],
  9: ['Labor signs: water breaking, contractions, bleeding.', 'Keep the hospital number handy always.', 'Stay calm — you are ready!'],
};

const MONTH_LABELS_HI = ['', 'पहला', 'दूसरा', 'तीसरा', 'चौथा', 'पाँचवाँ', 'छठा', 'सातवाँ', 'आठवाँ', 'नौवाँ'];
const MONTH_LABELS_EN = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th'];

export default function PersonalizationBanner() {
  const { i18n } = useTranslation();
  const isHindi = i18n.language === 'hi';
  const { pregnancyMonth, userName } = usePersonalization();

  if (!pregnancyMonth) return null;

  const tips = isHindi ? DAILY_TIPS_HI[pregnancyMonth] : DAILY_TIPS_EN[pregnancyMonth];
  const dayOfYear = Math.floor(Date.now() / 86400000);
  const tip = tips[dayOfYear % tips.length];
  const monthLabel = isHindi ? MONTH_LABELS_HI[pregnancyMonth] : MONTH_LABELS_EN[pregnancyMonth];

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="mx-4 mt-4 md:mx-auto md:max-w-3xl"
    >
      <div
        className="rounded-3xl p-4 md:p-5 border border-pink-200 shadow-sm flex items-start gap-4"
        style={{ background: 'linear-gradient(135deg, #FFF0F5 0%, #FFF5F0 100%)' }}
      >
        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
          <Baby size={22} className="text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-bold text-primary uppercase tracking-wide" style={{ fontFamily: "'Hind', sans-serif" }}>
              {isHindi
                ? `${userName ? userName + ' — ' : ''}${monthLabel} महीना`
                : `${userName ? userName + ' — ' : ''}${monthLabel} Month`}
            </span>
            <span className="text-[10px] px-2 py-0.5 bg-primary/10 text-primary rounded-full font-semibold">
              {isHindi ? 'आपका महीना' : 'Your Month'}
            </span>
          </div>
          <div className="flex items-start gap-2">
            <Sparkles size={14} className="text-amber-500 mt-0.5 shrink-0" />
            <p className="text-sm text-foreground leading-relaxed" style={{ fontFamily: "'Hind', sans-serif" }}>
              <span className="font-semibold text-muted-foreground text-xs">
                {isHindi ? 'आज की सलाह: ' : 'Today\'s tip: '}
              </span>
              {tip}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
