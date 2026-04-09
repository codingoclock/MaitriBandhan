import { useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { Heart, MapPin, MessageCircle, Bell } from 'lucide-react';

const STATS = [
  {
    icon: Heart,
    color: 'bg-pink-100 text-pink-600',
    valueHi: '५०,०००+',
    valueEn: '50,000+',
    labelHi: 'माताएं सहायता प्राप्त',
    labelEn: 'Mothers Supported',
    subHi: 'हर महीने बढ़ रहा है',
    subEn: 'Growing every month',
  },
  {
    icon: MapPin,
    color: 'bg-orange-100 text-orange-500',
    valueHi: '१,२००+',
    valueEn: '1,200+',
    labelHi: 'देखभाल केंद्र मैप',
    labelEn: 'Care Centers Mapped',
    subHi: 'सरकारी, NGO और क्लीनिक',
    subEn: 'Govt, NGO & Clinics',
  },
  {
    icon: MessageCircle,
    color: 'bg-rose-100 text-rose-600',
    valueHi: '२,५०,०००+',
    valueEn: '2,50,000+',
    labelHi: 'सवालों के जवाब',
    labelEn: 'Questions Answered',
    subHi: 'AI हिंदी सहायक द्वारा',
    subEn: 'By AI Hindi assistant',
  },
  {
    icon: Bell,
    color: 'bg-amber-100 text-amber-600',
    valueHi: '१०,०००+',
    valueEn: '10,000+',
    labelHi: 'रिमाइंडर सेट',
    labelEn: 'Reminders Set',
    subHi: 'जाँच और दवाओं के लिए',
    subEn: 'For checkups & medicines',
  },
];

function StatCard({ stat, index }: { stat: typeof STATS[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const { i18n } = useTranslation();
  const isHindi = i18n.language === 'hi';
  const Icon = stat.icon;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1, ease: 'easeOut' }}
      className="bg-white rounded-3xl p-6 shadow-md border border-border flex flex-col items-center text-center hover:shadow-lg transition-shadow"
    >
      <div className={`w-14 h-14 rounded-2xl ${stat.color} flex items-center justify-center mb-4`}>
        <Icon size={26} />
      </div>
      <p
        className="text-3xl font-bold text-foreground mb-1"
        style={{ fontFamily: "'Poppins', sans-serif" }}
      >
        {isHindi ? stat.valueHi : stat.valueEn}
      </p>
      <p
        className="text-sm font-semibold text-foreground mb-1"
        style={{ fontFamily: "'Hind', sans-serif" }}
      >
        {isHindi ? stat.labelHi : stat.labelEn}
      </p>
      <p
        className="text-xs text-muted-foreground"
        style={{ fontFamily: "'Hind', sans-serif" }}
      >
        {isHindi ? stat.subHi : stat.subEn}
      </p>
    </motion.div>
  );
}

export default function ImpactStats() {
  const { i18n } = useTranslation();
  const isHindi = i18n.language === 'hi';
  const headRef = useRef<HTMLDivElement>(null);
  const headInView = useInView(headRef, { once: true });

  return (
    <section className="py-14 md:py-18" style={{ background: '#FDF3E7' }}>
      <div className="container mx-auto px-4 max-w-5xl">
        <motion.div
          ref={headRef}
          initial={{ opacity: 0, y: 16 }}
          animate={headInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="text-center mb-10"
        >
          <span className="inline-block px-4 py-1.5 bg-amber-100 text-amber-700 rounded-full text-xs font-semibold mb-3 uppercase tracking-wide">
            {isHindi ? 'हमारा प्रभाव' : 'Our Impact'}
          </span>
          <h2
            className="text-3xl md:text-4xl font-bold text-foreground mb-2"
            style={{ fontFamily: "'Hind', sans-serif" }}
          >
            {isHindi ? 'लाखों माताओं का विश्वास' : 'Trusted by Millions of Mothers'}
          </h2>
          <p className="text-muted-foreground text-sm max-w-lg mx-auto" style={{ fontFamily: "'Hind', sans-serif" }}>
            {isHindi
              ? 'MaitriBandhan हर दिन माताओं की मदद कर रहा है — सही जानकारी, सही समय पर।'
              : 'MaitriBandhan helps mothers every day — the right information, at the right time.'}
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATS.map((s, i) => <StatCard key={i} stat={s} index={i} />)}
        </div>
      </div>
    </section>
  );
}
