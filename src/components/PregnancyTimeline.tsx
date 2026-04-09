import { useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { useTranslation } from 'react-i18next';

interface MonthInfo {
  month: number;
  labelHi: string;
  labelEn: string;
  sizeHi: string;
  sizeEn: string;
  descHi: string;
  descEn: string;
  emoji: string;
  color: string;
  dotColor: string;
}

const MONTHS: MonthInfo[] = [
  {
    month: 1,
    labelHi: 'महीना १',
    labelEn: 'Month 1',
    sizeHi: 'खसखस के दाने जितना',
    sizeEn: 'Size of a poppy seed',
    descHi: 'हृदय बनना शुरू होता है। फोलिक एसिड बहुत जरूरी है।',
    descEn: 'Heart begins forming. Folic acid is essential.',
    emoji: '🌱',
    color: '#FFF0F5',
    dotColor: '#F48FB1',
  },
  {
    month: 2,
    labelHi: 'महीना २',
    labelEn: 'Month 2',
    sizeHi: 'राजमा के दाने जितना',
    sizeEn: 'Size of a kidney bean',
    descHi: 'अंग विकसित हो रहे हैं। मतली सामान्य है — छोटे-छोटे भोजन लें।',
    descEn: 'Organs are developing. Nausea is normal — eat small meals.',
    emoji: '🫘',
    color: '#FFF5F0',
    dotColor: '#FFAB76',
  },
  {
    month: 3,
    labelHi: 'महीना ३',
    labelEn: 'Month 3',
    sizeHi: 'अंगूर जितना',
    sizeEn: 'Size of a grape',
    descHi: 'पहली तिमाही पूरी! उंगलियाँ और पैर की उंगलियाँ बन रही हैं।',
    descEn: 'First trimester complete! Fingers and toes are forming.',
    emoji: '🍇',
    color: '#FFF0FF',
    dotColor: '#CE93D8',
  },
  {
    month: 4,
    labelHi: 'महीना ४',
    labelEn: 'Month 4',
    sizeHi: 'नींबू जितना',
    sizeEn: 'Size of a lemon',
    descHi: 'शिशु हिलने लगता है। आप थोड़ा बेहतर महसूस करेंगी।',
    descEn: 'Baby starts moving. You may start feeling better.',
    emoji: '🍋',
    color: '#FFFDE7',
    dotColor: '#FFD54F',
  },
  {
    month: 5,
    labelHi: 'महीना ५',
    labelEn: 'Month 5',
    sizeHi: 'केले जितना',
    sizeEn: 'Size of a banana',
    descHi: 'शिशु की हलचल महसूस होती है। अल्ट्रासाउंड से लिंग पता चल सकता है।',
    descEn: 'You can feel baby movements. Gender may be visible on ultrasound.',
    emoji: '🍌',
    color: '#F0FFF4',
    dotColor: '#81C784',
  },
  {
    month: 6,
    labelHi: 'महीना ६',
    labelEn: 'Month 6',
    sizeHi: 'मक्के के भुट्टे जितना',
    sizeEn: 'Size of a corn cob',
    descHi: 'शिशु आवाजें सुन सकता है। उससे बात करें, गाना गाएं।',
    descEn: 'Baby can hear sounds. Talk to them, sing songs.',
    emoji: '🌽',
    color: '#FFF8E1',
    dotColor: '#FFB300',
  },
  {
    month: 7,
    labelHi: 'महीना ७',
    labelEn: 'Month 7',
    sizeHi: 'बैंगन जितना',
    sizeEn: 'Size of an eggplant',
    descHi: 'तीसरी तिमाही शुरू! अस्पताल की व्यवस्था करना शुरू करें।',
    descEn: 'Third trimester begins! Start planning for hospital.',
    emoji: '🍆',
    color: '#F3E5F5',
    dotColor: '#AB47BC',
  },
  {
    month: 8,
    labelHi: 'महीना ८',
    labelEn: 'Month 8',
    sizeHi: 'नारियल जितना',
    sizeEn: 'Size of a coconut',
    descHi: 'शिशु का वजन बढ़ रहा है। आराम करें और नियमित जाँच करवाएं।',
    descEn: 'Baby is gaining weight. Rest and get regular checkups.',
    emoji: '🥥',
    color: '#E8F5E9',
    dotColor: '#4CAF50',
  },
  {
    month: 9,
    labelHi: 'महीना ९',
    labelEn: 'Month 9',
    sizeHi: 'तरबूज जितना',
    sizeEn: 'Size of a watermelon',
    descHi: 'शिशु आने के लिए तैयार है! प्रसव के लक्षण पहचानें।',
    descEn: 'Baby is ready to arrive! Recognize signs of labor.',
    emoji: '🍉',
    color: '#FCE4EC',
    dotColor: '#E91E63',
  },
];

function TimelineCard({ info, index, isLeft }: { info: MonthInfo; index: number; isLeft: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const { i18n } = useTranslation();
  const isHindi = i18n.language === 'hi';

  return (
    <div ref={ref} className={`flex items-center gap-0 ${isLeft ? 'flex-row' : 'flex-row-reverse'} relative`}>
      {/* Card */}
      <motion.div
        initial={{ opacity: 0, x: isLeft ? -40 : 40 }}
        animate={inView ? { opacity: 1, x: 0 } : {}}
        transition={{ duration: 0.55, delay: 0.05, ease: 'easeOut' }}
        className="w-[calc(50%-28px)] rounded-3xl p-5 shadow-md border border-white/80"
        style={{ background: info.color }}
      >
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">{info.emoji}</span>
          <div>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
              {isHindi ? info.labelHi : info.labelEn}
            </p>
            <p className="text-sm font-semibold text-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
              {isHindi ? info.sizeHi : info.sizeEn}
            </p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed" style={{ fontFamily: "'Hind', sans-serif" }}>
          {isHindi ? info.descHi : info.descEn}
        </p>
      </motion.div>

      {/* Centre dot + month number */}
      <div className="w-14 flex flex-col items-center shrink-0 z-10">
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={inView ? { scale: 1, opacity: 1 } : {}}
          transition={{ duration: 0.4, delay: 0.1, ease: 'backOut' }}
          className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg border-4 border-white font-bold text-white text-base"
          style={{ background: info.dotColor, fontFamily: "'Poppins', sans-serif" }}
        >
          {index + 1}
        </motion.div>
      </div>

      {/* Spacer for opposite side */}
      <div className="w-[calc(50%-28px)]" />
    </div>
  );
}

export default function PregnancyTimeline() {
  const { i18n } = useTranslation();
  const isHindi = i18n.language === 'hi';
  const titleRef = useRef<HTMLDivElement>(null);
  const titleInView = useInView(titleRef, { once: true });

  return (
    <section className="py-16 md:py-20 relative overflow-hidden" style={{ background: '#FAFAFA' }}>
      {/* Vertical line */}
      <div
        className="absolute left-1/2 top-32 bottom-16 w-0.5 -translate-x-1/2 rounded-full"
        style={{ background: 'linear-gradient(to bottom, #F48FB1, #FFAB76, #CE93D8, #FFD54F, #81C784, #FFB300, #AB47BC, #4CAF50, #E91E63)' }}
      />

      <div className="container mx-auto px-4 max-w-4xl">
        {/* Heading */}
        <motion.div
          ref={titleRef}
          initial={{ opacity: 0, y: 20 }}
          animate={titleInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-1.5 bg-pink-100 text-primary rounded-full text-xs font-semibold mb-3 uppercase tracking-wide">
            {isHindi ? 'गर्भावस्था यात्रा' : 'Pregnancy Journey'}
          </span>
          <h2
            className="text-3xl md:text-4xl font-bold text-foreground mb-3"
            style={{ fontFamily: "'Hind', sans-serif" }}
          >
            {isHindi ? '९ महीने की अद्भुत यात्रा' : '9 Months of an Amazing Journey'}
          </h2>
          <p className="text-muted-foreground text-base max-w-xl mx-auto" style={{ fontFamily: "'Hind', sans-serif" }}>
            {isHindi
              ? 'हर महीने आपका शिशु कुछ नया सीखता है — जानें क्या हो रहा है।'
              : 'Every month your baby learns something new — discover what\'s happening.'}
          </p>
        </motion.div>

        {/* Timeline items */}
        <div className="flex flex-col gap-8 relative">
          {MONTHS.map((info, i) => (
            <TimelineCard key={info.month} info={info} index={i} isLeft={i % 2 === 0} />
          ))}
        </div>
      </div>
    </section>
  );
}
