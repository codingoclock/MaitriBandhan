import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { Apple, Activity, CheckCircle2, XCircle, Baby, AlertCircle } from 'lucide-react';
import { getLinkedDoctorNote } from '@/lib/doctorNoteStorage';
import { getConditionSpecificAdvice, getConditionName } from '@/lib/conditionDetector';

interface MonthData {
  eat: { hi: string; en: string }[];
  posture: { hi: string; en: string }[];
  doList: { hi: string; en: string }[];
  dontList: { hi: string; en: string }[];
  babyHi: string;
  babyEn: string;
}

const MONTHLY_DATA: Record<number, MonthData> = {
  1: {
    babyHi: 'शिशु एक छोटे बीज जितना है। हृदय बनना शुरू होता है।',
    babyEn: 'Baby is the size of a small seed. Heart begins forming.',
    eat: [
      { hi: 'फोलिक एसिड — हरी पत्तेदार सब्जियां', en: 'Folic acid — leafy green vegetables' },
      { hi: 'दाल, राजमा, चना', en: 'Lentils, kidney beans, chickpeas' },
      { hi: 'संतरा, आंवला — विटामिन C', en: 'Orange, amla — Vitamin C' },
      { hi: 'दूध और दही — कैल्शियम', en: 'Milk and curd — calcium' },
    ],
    posture: [
      { hi: 'सीधे बैठें, झुककर काम न करें', en: 'Sit straight, avoid bending over' },
      { hi: 'हल्की सैर — 20 मिनट रोज', en: 'Light walk — 20 minutes daily' },
      { hi: 'भारी सामान न उठाएं', en: 'Do not lift heavy objects' },
    ],
    doList: [
      { hi: 'फोलिक एसिड की गोली लें', en: 'Take folic acid supplements' },
      { hi: 'पहली डॉक्टर जाँच करवाएं', en: 'Get first doctor checkup' },
      { hi: 'खूब पानी पिएं', en: 'Drink plenty of water' },
    ],
    dontList: [
      { hi: 'शराब और धूम्रपान बिल्कुल नहीं', en: 'No alcohol or smoking' },
      { hi: 'कच्चा मांस न खाएं', en: 'Avoid raw meat' },
      { hi: 'बिना डॉक्टर की सलाह दवा न लें', en: 'No medicine without doctor advice' },
    ],
  },
  2: {
    babyHi: 'शिशु एक अंगूर जितना है। चेहरे की विशेषताएं बन रही हैं।',
    babyEn: 'Baby is the size of a grape. Facial features are forming.',
    eat: [
      { hi: 'आयरन — पालक, चुकंदर, अनार', en: 'Iron — spinach, beetroot, pomegranate' },
      { hi: 'प्रोटीन — अंडे, दालें, पनीर', en: 'Protein — eggs, lentils, paneer' },
      { hi: 'अदरक की चाय — मतली के लिए', en: 'Ginger tea — for nausea' },
    ],
    posture: [
      { hi: 'करवट लेकर सोना शुरू करें', en: 'Start sleeping on your side' },
      { hi: 'योग और हल्के व्यायाम', en: 'Yoga and light exercises' },
    ],
    doList: [
      { hi: 'मतली के लिए छोटे-छोटे भोजन करें', en: 'Eat small meals for nausea' },
      { hi: 'पर्याप्त आराम करें', en: 'Get adequate rest' },
    ],
    dontList: [
      { hi: 'अधिक कैफीन न लें', en: 'Avoid excess caffeine' },
      { hi: 'तेज़ गंध वाली जगहों से बचें', en: 'Avoid strong smells' },
    ],
  },
  3: {
    babyHi: 'शिशु एक नींबू जितना है। उंगलियां और पैर की उंगलियां बन रही हैं।',
    babyEn: 'Baby is the size of a lemon. Fingers and toes are forming.',
    eat: [
      { hi: 'कैल्शियम — दूध, पनीर, दही', en: 'Calcium — milk, paneer, curd' },
      { hi: 'ओमेगा-3 — अखरोट, अलसी', en: 'Omega-3 — walnuts, flaxseeds' },
      { hi: 'फाइबर — साबुत अनाज, फल', en: 'Fiber — whole grains, fruits' },
    ],
    posture: [
      { hi: 'बाईं करवट सोना बेहतर है', en: 'Sleeping on left side is better' },
      { hi: 'तैराकी फायदेमंद है', en: 'Swimming is beneficial' },
    ],
    doList: [
      { hi: 'अल्ट्रासाउंड जाँच करवाएं', en: 'Get ultrasound checkup' },
      { hi: 'दाँतों की जाँच करवाएं', en: 'Get dental checkup' },
    ],
    dontList: [
      { hi: 'पीठ के बल न सोएं', en: 'Do not sleep on your back' },
      { hi: 'ऊँची एड़ी के जूते न पहनें', en: 'Avoid high heels' },
    ],
  },
  4: {
    babyHi: 'शिशु एक आम जितना है। हलचल महसूस होने लगती है।',
    babyEn: 'Baby is the size of a mango. You may start feeling movements.',
    eat: [
      { hi: 'आयरन और कैल्शियम जारी रखें', en: 'Continue iron and calcium' },
      { hi: 'विटामिन D — धूप और दूध', en: 'Vitamin D — sunlight and milk' },
      { hi: 'हरी सब्जियां और फल', en: 'Green vegetables and fruits' },
    ],
    posture: [
      { hi: 'प्रसव पूर्व योग शुरू करें', en: 'Start prenatal yoga' },
      { hi: 'लंबे समय तक खड़े न रहें', en: 'Avoid standing for long' },
    ],
    doList: [
      { hi: 'शिशु की हलचल नोट करें', en: 'Note baby movements' },
      { hi: 'प्रसव पूर्व कक्षाएं लें', en: 'Attend prenatal classes' },
    ],
    dontList: [
      { hi: 'अधिक नमक न खाएं', en: 'Avoid excess salt' },
      { hi: 'लंबी यात्रा से बचें', en: 'Avoid long journeys' },
    ],
  },
  5: {
    babyHi: 'शिशु एक केले जितना है। शिशु सुन सकता है।',
    babyEn: 'Baby is the size of a banana. Baby can hear now.',
    eat: [
      { hi: 'प्रोटीन बढ़ाएं — दालें, अंडे', en: 'Increase protein — lentils, eggs' },
      { hi: 'नारियल पानी पिएं', en: 'Drink coconut water' },
      { hi: 'छोटे-छोटे भोजन बार-बार', en: 'Small frequent meals' },
    ],
    posture: [
      { hi: 'शिशु से बात करें — वो सुनता है', en: 'Talk to baby — they can hear' },
      { hi: 'हल्का संगीत सुनें', en: 'Listen to soft music' },
    ],
    doList: [
      { hi: 'अस्पताल का चयन करें', en: 'Choose your hospital' },
      { hi: 'बीमा की जाँच करें', en: 'Check insurance coverage' },
    ],
    dontList: [
      { hi: 'पेट पर दबाव न डालें', en: 'Do not put pressure on abdomen' },
      { hi: 'तेज़ आवाज़ से बचें', en: 'Avoid loud noises' },
    ],
  },
  6: {
    babyHi: 'शिशु एक मकई जितना है। आँखें खुलने लगती हैं।',
    babyEn: 'Baby is the size of corn. Eyes begin to open.',
    eat: [
      { hi: 'आयरन — खून की कमी से बचाव', en: 'Iron — prevent anemia' },
      { hi: 'विटामिन C — आयरन अवशोषण के लिए', en: 'Vitamin C — for iron absorption' },
      { hi: 'खजूर — ऊर्जा के लिए', en: 'Dates — for energy' },
    ],
    posture: [
      { hi: 'बाईं करवट सोएं', en: 'Sleep on left side' },
      { hi: 'पैरों को ऊँचा रखें — सूजन के लिए', en: 'Elevate feet — for swelling' },
    ],
    doList: [
      { hi: 'ग्लूकोज़ टेस्ट करवाएं', en: 'Get glucose test done' },
      { hi: 'स्तनपान की जानकारी लें', en: 'Learn about breastfeeding' },
    ],
    dontList: [
      { hi: 'अचानक उठने-बैठने से बचें', en: 'Avoid sudden movements' },
      { hi: 'तेज़ मसालेदार खाना कम करें', en: 'Reduce spicy food' },
    ],
  },
  7: {
    babyHi: 'शिशु एक नारियल जितना है। शिशु का वजन बढ़ रहा है।',
    babyEn: 'Baby is the size of a coconut. Baby is gaining weight.',
    eat: [
      { hi: 'कैल्शियम और आयरन बढ़ाएं', en: 'Increase calcium and iron' },
      { hi: 'हल्का और पचने योग्य भोजन', en: 'Light and digestible food' },
      { hi: 'खूब पानी पिएं', en: 'Drink plenty of water' },
    ],
    posture: [
      { hi: 'हर 2 घंटे में थोड़ा चलें', en: 'Walk a little every 2 hours' },
      { hi: 'पीठ के बल बिल्कुल न सोएं', en: 'Never sleep on your back' },
    ],
    doList: [
      { hi: 'हर 2 सप्ताह में डॉक्टर से मिलें', en: 'See doctor every 2 weeks' },
      { hi: 'अस्पताल का बैग तैयार करना शुरू करें', en: 'Start preparing hospital bag' },
    ],
    dontList: [
      { hi: 'अकेले यात्रा न करें', en: 'Do not travel alone' },
      { hi: 'भारी काम न करें', en: 'Avoid heavy work' },
    ],
  },
  8: {
    babyHi: 'शिशु एक तरबूज जितना है। प्रसव की तैयारी शुरू।',
    babyEn: 'Baby is the size of a watermelon. Preparing for birth.',
    eat: [
      { hi: 'खजूर — प्रसव में सहायक', en: 'Dates — helpful for labor' },
      { hi: 'हल्का भोजन — पेट पर कम दबाव', en: 'Light food — less pressure on stomach' },
      { hi: 'नारियल पानी और जूस', en: 'Coconut water and juices' },
    ],
    posture: [
      { hi: 'प्रसव की मुद्राएं सीखें', en: 'Learn labor positions' },
      { hi: 'श्वास व्यायाम करें', en: 'Practice breathing exercises' },
    ],
    doList: [
      { hi: 'अस्पताल का बैग तैयार रखें', en: 'Keep hospital bag ready' },
      { hi: 'प्रसव के संकेत जानें', en: 'Know signs of labor' },
    ],
    dontList: [
      { hi: 'तनाव न लें', en: 'Do not take stress' },
      { hi: 'लंबे समय तक खड़े न रहें', en: 'Do not stand for long' },
    ],
  },
  9: {
    babyHi: 'शिशु पूरी तरह तैयार है। प्रसव कभी भी हो सकता है।',
    babyEn: 'Baby is fully ready. Labor can happen anytime.',
    eat: [
      { hi: 'हल्का और आसानी से पचने वाला भोजन', en: 'Light and easily digestible food' },
      { hi: 'खजूर और शहद', en: 'Dates and honey' },
      { hi: 'खूब पानी पिएं', en: 'Drink plenty of water' },
    ],
    posture: [
      { hi: 'हल्की सैर — प्रसव में मदद', en: 'Light walks — helps with labor' },
      { hi: 'परिवार के साथ रहें', en: 'Stay with family' },
    ],
    doList: [
      { hi: 'हर सप्ताह डॉक्टर से मिलें', en: 'See doctor every week' },
      { hi: 'अस्पताल का रास्ता जानें', en: 'Know the way to hospital' },
      { hi: 'मानसिक शांति बनाए रखें', en: 'Maintain mental peace' },
    ],
    dontList: [
      { hi: 'अकेले न रहें', en: 'Do not be alone' },
      { hi: 'तेज़ दर्द होने पर तुरंत अस्पताल जाएं', en: 'Go to hospital immediately if severe pain' },
    ],
  },
};

const SECTION_CONFIG = [
  { key: 'eat' as const, icon: Apple, color: 'text-green-600', bg: 'bg-green-100', titleHi: 'क्या खाएं', titleEn: 'What to Eat' },
  { key: 'posture' as const, icon: Activity, color: 'text-blue-600', bg: 'bg-blue-100', titleHi: 'शरीर की मुद्रा', titleEn: 'Body Posture' },
  { key: 'doList' as const, icon: CheckCircle2, color: 'text-primary', bg: 'bg-pink-100', titleHi: 'क्या करें', titleEn: 'What to Do' },
  { key: 'dontList' as const, icon: XCircle, color: 'text-red-500', bg: 'bg-red-100', titleHi: 'क्या न करें', titleEn: 'What Not to Do' },
];

export default function MonthlyGuidance() {
  const { i18n } = useTranslation();
  const isHindi = i18n.language === 'hi';
  const [activeMonth, setActiveMonth] = useState(1);
  const [doctorNote, setDoctorNote] = useState(getLinkedDoctorNote());

  useEffect(() => {
    // Check for linked doctor note on mount
    const note = getLinkedDoctorNote();
    setDoctorNote(note);
  }, []);

  const data = MONTHLY_DATA[activeMonth];

  return (
    <section className="bg-white py-16 md:py-20">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-2" style={{ fontFamily: "'Hind', sans-serif" }}>
            {isHindi ? 'मासिक मार्गदर्शन' : 'Monthly Guidance'}
          </h2>
          <p className="text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
            {isHindi ? 'हर महीने के लिए विशेष सलाह — खाना, देखभाल, और सावधानियाँ' : 'Special advice for each month — food, care, and precautions'}
          </p>
        </motion.div>

        {/* Month selector */}
        <div className="flex items-center justify-center gap-2 mb-8 flex-wrap">
          {Array.from({ length: 9 }, (_, i) => i + 1).map(m => (
            <motion.button
              key={m}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveMonth(m)}
              className={`relative w-12 h-12 rounded-full font-bold text-sm transition-all duration-200 ${
                activeMonth === m
                  ? 'bg-primary text-white shadow-lg scale-110'
                  : 'bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary'
              }`}
              style={{ fontFamily: "'Hind', sans-serif" }}
            >
              {m}
              {activeMonth === m && (
                <motion.div
                  layoutId="month-indicator"
                  className="absolute inset-0 rounded-full ring-4 ring-primary/20"
                />
              )}
            </motion.button>
          ))}
        </div>

        {/* Baby size card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeMonth}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            <div className="bg-gradient-to-r from-pink-50 to-orange-50 rounded-3xl p-5 border border-pink-100 mb-6 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                <Baby size={28} className="text-primary" />
              </div>
              <div>
                <p className="text-xs font-semibold text-primary mb-1" style={{ fontFamily: "'Hind', sans-serif" }}>
                  {isHindi ? `महीना ${activeMonth} — शिशु का विकास` : `Month ${activeMonth} — Baby Development`}
                </p>
                <p className="text-sm text-foreground font-medium" style={{ fontFamily: "'Hind', sans-serif" }}>
                  {isHindi ? data.babyHi : data.babyEn}
                </p>
              </div>
            </div>

            {/* Content grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SECTION_CONFIG.map((sec, i) => {
                const Icon = sec.icon;
                const items = data[sec.key];
                return (
                  <motion.div
                    key={sec.key}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.07 }}
                    className="bg-white rounded-2xl p-5 border border-border shadow-sm"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <div className={`w-9 h-9 rounded-xl ${sec.bg} flex items-center justify-center`}>
                        <Icon size={16} className={sec.color} />
                      </div>
                      <h3 className="font-bold text-foreground text-sm" style={{ fontFamily: "'Hind', sans-serif" }}>
                        {isHindi ? sec.titleHi : sec.titleEn}
                      </h3>
                    </div>
                    <ul className="space-y-1.5">
                      {items.map((item, j) => (
                        <li key={j} className="flex items-start gap-2 text-sm text-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                          <span className="w-1.5 h-1.5 rounded-full bg-primary/40 shrink-0 mt-1.5" />
                          {isHindi ? item.hi : item.en}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                );
              })}
            </div>

            {/* Condition-Specific Advice (if doctor note exists) */}
            {doctorNote && doctorNote.conditions && doctorNote.conditions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 }}
                className="mt-8 bg-gradient-to-r from-purple-50 to-blue-50 rounded-3xl p-6 border border-purple-200"
              >
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center shrink-0">
                    <AlertCircle size={20} className="text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground text-base" style={{ fontFamily: "'Hind', sans-serif" }}>
                      {isHindi ? '⚕️ आपकी स्वास्थ्य स्थितियों के लिए विशेष सलाह' : '⚕️ Personalized Care for Your Conditions'}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1" style={{ fontFamily: "'Hind', sans-serif" }}>
                      {isHindi ? 'आपके डॉक्टर की नोट के आधार पर:' : 'Based on your doctor\'s notes:'}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {doctorNote.conditions.map((condition, idx) => {
                    const condName = getConditionName(condition as any);
                    const adviceList = getConditionSpecificAdvice(condition as any, activeMonth);
                    
                    return (
                      <motion.div
                        key={condition}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="bg-white rounded-2xl p-4 border border-purple-100"
                      >
                        <p className="font-semibold text-sm text-purple-700 mb-2" style={{ fontFamily: "'Hind', sans-serif" }}>
                          🏥 {isHindi ? condName.hi : condName.en}
                        </p>
                        <ul className="space-y-1.5">
                          {adviceList.map((item, j) => (
                            <li key={j} className="text-xs text-foreground flex items-start gap-2" style={{ fontFamily: "'Hind', sans-serif" }}>
                              <span className="text-purple-600 mt-0.5">✓</span>
                              <span>{isHindi ? item.hi : item.en}</span>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="mt-4 p-3 bg-white/60 rounded-xl border border-purple-100">
                  <p className="text-xs text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                    💡 {isHindi ? 'ये सलाहें आपकी विशेष परिस्थितियों को ध्यान में रखते हुए दी जा रही हैं। किसी भी संदेह के लिए अपने डॉक्टर से संपर्क करें।' : '💡 This advice is personalized for your health conditions. Always consult your doctor if unsure.'}
                  </p>
                </div>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
