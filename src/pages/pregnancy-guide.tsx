import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { Leaf, ShieldAlert, Heart, CheckCircle2, XCircle, Apple, Activity } from 'lucide-react';

interface GuideSection {
  icon: React.ElementType;
  color: string;
  bgColor: string;
  titleHi: string;
  titleEn: string;
  items: { hi: string; en: string }[];
}

const GUIDE_DATA: Record<'1' | '2' | '3', { nutrition: GuideSection; care: GuideSection; warnings: GuideSection; doList: GuideSection; dontList: GuideSection }> = {
  '1': {
    nutrition: {
      icon: Apple, color: 'text-green-600', bgColor: 'bg-green-100',
      titleHi: 'क्या खाएं', titleEn: 'What to Eat',
      items: [
        { hi: 'फोलिक एसिड युक्त भोजन — हरी सब्जियां, दाल', en: 'Folic acid rich foods — green vegetables, lentils' },
        { hi: 'आयरन के लिए पालक, चुकंदर, अनार', en: 'Iron sources — spinach, beetroot, pomegranate' },
        { hi: 'प्रोटीन — दूध, दही, अंडे, दालें', en: 'Protein — milk, curd, eggs, pulses' },
        { hi: 'विटामिन C — संतरा, आंवला, नींबू', en: 'Vitamin C — orange, amla, lemon' },
        { hi: 'खूब पानी पिएं — दिन में 8-10 गिलास', en: 'Drink plenty of water — 8-10 glasses daily' },
      ],
    },
    care: {
      icon: Heart, color: 'text-pink-600', bgColor: 'bg-pink-100',
      titleHi: 'देखभाल', titleEn: 'Care',
      items: [
        { hi: 'डॉक्टर से पहली जाँच करवाएं', en: 'Get your first doctor checkup' },
        { hi: 'फोलिक एसिड की गोली लें', en: 'Take folic acid supplements' },
        { hi: 'पर्याप्त नींद लें — 8 घंटे', en: 'Get adequate sleep — 8 hours' },
        { hi: 'हल्की सैर करें', en: 'Take light walks' },
        { hi: 'तनाव से दूर रहें', en: 'Stay away from stress' },
      ],
    },
    warnings: {
      icon: ShieldAlert, color: 'text-orange-600', bgColor: 'bg-orange-100',
      titleHi: 'सावधानियाँ', titleEn: 'Precautions',
      items: [
        { hi: 'शराब और धूम्रपान बिल्कुल नहीं', en: 'Absolutely no alcohol or smoking' },
        { hi: 'कच्चा मांस और कच्चे अंडे न खाएं', en: 'Avoid raw meat and raw eggs' },
        { hi: 'भारी सामान न उठाएं', en: 'Do not lift heavy objects' },
        { hi: 'बिना डॉक्टर की सलाह के दवा न लें', en: 'Do not take medicine without doctor advice' },
      ],
    },
    doList: {
      icon: CheckCircle2, color: 'text-blue-600', bgColor: 'bg-blue-100',
      titleHi: 'क्या करें', titleEn: 'What to Do',
      items: [
        { hi: 'नियमित जाँच करवाएं', en: 'Get regular checkups' },
        { hi: 'खुश रहें, सकारात्मक सोचें', en: 'Stay happy and think positively' },
        { hi: 'परिवार का सहयोग लें', en: 'Take family support' },
      ],
    },
    dontList: {
      icon: XCircle, color: 'text-red-500', bgColor: 'bg-red-100',
      titleHi: 'क्या न करें', titleEn: 'What Not to Do',
      items: [
        { hi: 'अधिक कैफीन न लें', en: 'Avoid excessive caffeine' },
        { hi: 'ज़्यादा देर खड़े न रहें', en: 'Do not stand for too long' },
        { hi: 'तेज़ गर्मी से बचें', en: 'Avoid extreme heat' },
      ],
    },
  },
  '2': {
    nutrition: {
      icon: Apple, color: 'text-green-600', bgColor: 'bg-green-100',
      titleHi: 'क्या खाएं', titleEn: 'What to Eat',
      items: [
        { hi: 'कैल्शियम — दूध, पनीर, दही', en: 'Calcium — milk, paneer, curd' },
        { hi: 'ओमेगा-3 — अखरोट, अलसी के बीज', en: 'Omega-3 — walnuts, flaxseeds' },
        { hi: 'आयरन युक्त भोजन जारी रखें', en: 'Continue iron-rich foods' },
        { hi: 'फाइबर — साबुत अनाज, फल', en: 'Fiber — whole grains, fruits' },
        { hi: 'छोटे-छोटे भोजन बार-बार करें', en: 'Eat small frequent meals' },
      ],
    },
    care: {
      icon: Heart, color: 'text-pink-600', bgColor: 'bg-pink-100',
      titleHi: 'देखभाल', titleEn: 'Care',
      items: [
        { hi: 'अल्ट्रासाउंड जाँच करवाएं', en: 'Get ultrasound checkup' },
        { hi: 'हल्के व्यायाम जारी रखें', en: 'Continue light exercises' },
        { hi: 'दाँतों की जाँच करवाएं', en: 'Get dental checkup' },
        { hi: 'मातृत्व कपड़े पहनें', en: 'Wear maternity clothes' },
      ],
    },
    warnings: {
      icon: ShieldAlert, color: 'text-orange-600', bgColor: 'bg-orange-100',
      titleHi: 'सावधानियाँ', titleEn: 'Precautions',
      items: [
        { hi: 'पेट पर दबाव न डालें', en: 'Do not put pressure on abdomen' },
        { hi: 'लंबी यात्रा से बचें', en: 'Avoid long journeys' },
        { hi: 'अचानक उठने-बैठने से बचें', en: 'Avoid sudden movements' },
      ],
    },
    doList: {
      icon: CheckCircle2, color: 'text-blue-600', bgColor: 'bg-blue-100',
      titleHi: 'क्या करें', titleEn: 'What to Do',
      items: [
        { hi: 'शिशु की हलचल नोट करें', en: 'Note baby movements' },
        { hi: 'प्रसव पूर्व कक्षाएं लें', en: 'Attend prenatal classes' },
        { hi: 'अस्पताल का चयन करें', en: 'Choose your hospital' },
      ],
    },
    dontList: {
      icon: XCircle, color: 'text-red-500', bgColor: 'bg-red-100',
      titleHi: 'क्या न करें', titleEn: 'What Not to Do',
      items: [
        { hi: 'पीठ के बल न सोएं', en: 'Do not sleep on your back' },
        { hi: 'ऊँची एड़ी के जूते न पहनें', en: 'Avoid high heels' },
        { hi: 'अधिक नमक न खाएं', en: 'Avoid excess salt' },
      ],
    },
  },
  '3': {
    nutrition: {
      icon: Apple, color: 'text-green-600', bgColor: 'bg-green-100',
      titleHi: 'क्या खाएं', titleEn: 'What to Eat',
      items: [
        { hi: 'आयरन और कैल्शियम बढ़ाएं', en: 'Increase iron and calcium intake' },
        { hi: 'हल्का और पचने योग्य भोजन', en: 'Light and easily digestible food' },
        { hi: 'खजूर — प्रसव में सहायक', en: 'Dates — helpful for labor' },
        { hi: 'नारियल पानी पिएं', en: 'Drink coconut water' },
      ],
    },
    care: {
      icon: Heart, color: 'text-pink-600', bgColor: 'bg-pink-100',
      titleHi: 'देखभाल', titleEn: 'Care',
      items: [
        { hi: 'हर 2 सप्ताह में डॉक्टर से मिलें', en: 'See doctor every 2 weeks' },
        { hi: 'अस्पताल का बैग तैयार रखें', en: 'Keep hospital bag ready' },
        { hi: 'प्रसव के संकेत जानें', en: 'Know signs of labor' },
        { hi: 'करवट लेकर सोएं', en: 'Sleep on your side' },
      ],
    },
    warnings: {
      icon: ShieldAlert, color: 'text-orange-600', bgColor: 'bg-orange-100',
      titleHi: 'सावधानियाँ', titleEn: 'Precautions',
      items: [
        { hi: 'अकेले यात्रा न करें', en: 'Do not travel alone' },
        { hi: 'तेज़ दर्द होने पर तुरंत अस्पताल जाएं', en: 'Go to hospital immediately if severe pain' },
        { hi: 'पानी की थैली फटने पर तुरंत जाएं', en: 'Go immediately if water breaks' },
      ],
    },
    doList: {
      icon: CheckCircle2, color: 'text-blue-600', bgColor: 'bg-blue-100',
      titleHi: 'क्या करें', titleEn: 'What to Do',
      items: [
        { hi: 'स्तनपान की जानकारी लें', en: 'Learn about breastfeeding' },
        { hi: 'परिवार को तैयार रखें', en: 'Keep family prepared' },
        { hi: 'मानसिक शांति बनाए रखें', en: 'Maintain mental peace' },
      ],
    },
    dontList: {
      icon: XCircle, color: 'text-red-500', bgColor: 'bg-red-100',
      titleHi: 'क्या न करें', titleEn: 'What Not to Do',
      items: [
        { hi: 'भारी काम न करें', en: 'Avoid heavy work' },
        { hi: 'तनाव न लें', en: 'Do not take stress' },
        { hi: 'लंबे समय तक खड़े न रहें', en: 'Do not stand for long periods' },
      ],
    },
  },
};

export default function PregnancyGuide() {
  const { t, i18n } = useTranslation();
  const isHindi = i18n.language === 'hi';
  const [activeTri, setActiveTri] = useState<'1' | '2' | '3'>('1');
  const [activeMonth, setActiveMonth] = useState(1);

  const guide = GUIDE_DATA[activeTri];
  const sections = [guide.nutrition, guide.care, guide.doList, guide.dontList, guide.warnings];

  const triLabels = [
    { key: '1' as const, hi: t('guide_tri1'), weeks: '1-12' },
    { key: '2' as const, hi: t('guide_tri2'), weeks: '13-26' },
    { key: '3' as const, hi: t('guide_tri3'), weeks: '27-40' },
  ];

  // Month to trimester mapping
  const monthToTri = (m: number): '1' | '2' | '3' => {
    if (m <= 3) return '1';
    if (m <= 6) return '2';
    return '3';
  };

  const handleMonthClick = (m: number) => {
    setActiveMonth(m);
    setActiveTri(monthToTri(m));
  };

  return (
    <>
      <title>{t('guide_title')} — MaitriBandhan</title>
      <meta name="description" content="Complete pregnancy guide for all three trimesters in Hindi." />

      <div style={{ background: '#FFF5F7' }} className="min-h-screen">
        {/* Header */}
        <div className="bg-white border-b border-border px-4 py-6 shadow-sm">
          <div className="container mx-auto max-w-4xl">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Leaf size={20} className="text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                  {t('guide_title')}
                </h1>
                <p className="text-sm text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                  {t('guide_sub')}
                </p>
              </div>
            </div>

            {/* Trimester tabs */}
            <div className="flex gap-2">
              {triLabels.map(tri => (
                <button
                  key={tri.key}
                  onClick={() => setActiveTri(tri.key)}
                  className={`flex-1 py-2.5 px-3 rounded-2xl text-sm font-semibold transition-all ${
                    activeTri === tri.key
                      ? 'bg-primary text-white shadow-md'
                      : 'bg-muted text-muted-foreground hover:bg-primary/10'
                  }`}
                  style={{ fontFamily: "'Hind', sans-serif" }}
                >
                  <span className="block">{tri.hi}</span>
                  <span className="text-[10px] opacity-70">{t('guide_weeks_label')} {tri.weeks}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Monthly selector */}
        <div className="bg-white border-b border-border px-4 py-3">
          <div className="container mx-auto max-w-4xl">
            <p className="text-xs text-muted-foreground mb-2 font-medium" style={{ fontFamily: "'Hind', sans-serif" }}>
              {t('guide_select_month')}
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {Array.from({ length: 9 }, (_, i) => i + 1).map(m => (
                <button
                  key={m}
                  onClick={() => handleMonthClick(m)}
                  className={`w-10 h-10 rounded-full text-sm font-bold shrink-0 transition-all ${
                    activeMonth === m
                      ? 'bg-primary text-white shadow-md scale-110'
                      : 'bg-muted text-muted-foreground hover:bg-primary/10'
                  }`}
                  style={{ fontFamily: "'Hind', sans-serif" }}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="container mx-auto max-w-4xl px-4 py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTri}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {sections.map((section, i) => {
                const Icon = section.icon;
                return (
                  <motion.div
                    key={section.titleHi}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.07 }}
                    className="bg-white rounded-3xl p-5 border border-border shadow-sm"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${section.bgColor}`}>
                        <Icon size={18} className={section.color} />
                      </div>
                      <h3 className="font-bold text-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                        {isHindi ? section.titleHi : section.titleEn}
                      </h3>
                    </div>
                    <ul className="space-y-2">
                      {section.items.map((item, j) => (
                        <li key={j} className="flex items-start gap-2 text-sm text-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 mt-1.5 ${section.bgColor.replace('bg-', 'bg-').replace('100', '400')}`}
                            style={{ background: section.color.replace('text-', '').replace('-600', '').replace('-500', '') }}
                          />
                          {isHindi ? item.hi : item.en}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>

          {/* Activity tip */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-6 bg-white rounded-3xl p-5 border border-primary/20 shadow-sm"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Activity size={18} className="text-primary" />
              </div>
              <h3 className="font-bold text-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                {isHindi ? 'शरीर की मुद्रा और गतिविधि' : 'Body Posture & Activity'}
              </h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed" style={{ fontFamily: "'Hind', sans-serif" }}>
              {activeTri === '1'
                ? (isHindi ? 'सीधे बैठें, झुककर काम न करें। हल्की सैर दिन में 20-30 मिनट करें। भारी सामान उठाने से बचें।' : 'Sit straight, avoid bending. Take light walks for 20-30 minutes daily. Avoid lifting heavy objects.')
                : activeTri === '2'
                ? (isHindi ? 'करवट लेकर सोना शुरू करें। तैराकी और योग फायदेमंद है। लंबे समय तक एक ही स्थिति में न रहें।' : 'Start sleeping on your side. Swimming and yoga are beneficial. Avoid staying in one position for too long.')
                : (isHindi ? 'बाईं करवट सोएं — शिशु को अधिक रक्त मिलता है। सीढ़ियाँ धीरे चढ़ें। हमेशा किसी के साथ रहें।' : 'Sleep on left side — baby gets more blood flow. Climb stairs slowly. Always stay with someone.')
              }
            </p>
          </motion.div>
        </div>
      </div>
    </>
  );
}
