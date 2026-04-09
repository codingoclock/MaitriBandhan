import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import {
  Heart,
  MapPin,
  MessageCircle,
  BookOpen,
  FileText,
  ChevronRight,
  Star,
} from 'lucide-react';
import MonthlyGuidance from '@/components/MonthlyGuidance';
import PregnancyTimeline from '@/components/PregnancyTimeline';
import ImpactStats from '@/components/ImpactStats';
import PersonalizationBanner from '@/components/PersonalizationBanner';

// ─── Floating Blob ───────────────────────────────────────────────────────────
function FloatingBlob({
  className,
  style,
  delay = 0,
  duration = 10,
}: {
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  duration?: number;
}) {
  return (
    <motion.div
      className={`absolute rounded-full blur-3xl opacity-40 pointer-events-none ${className}`}
      style={style}
      animate={{ y: [0, -18, 0], x: [0, 8, 0] }}
      transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

// ─── Wave Divider ─────────────────────────────────────────────────────────────
function WaveDivider({ fill = '#FFFFFF', fromFill = 'transparent' }: { fill?: string; fromFill?: string }) {
  return (
    <div className="w-full overflow-hidden leading-none -mb-1" style={{ background: fromFill }}>
      <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full block">
        <path d="M0,40 C240,80 480,0 720,40 C960,80 1200,0 1440,40 L1440,80 L0,80 Z" fill={fill} />
      </svg>
    </div>
  );
}

// ─── Feature Card ─────────────────────────────────────────────────────────────
const FEATURES_CONFIG = [
  { icon: MessageCircle, color: 'bg-pink-100 text-pink-600', titleKey: 'feat_chat_title', descKey: 'feat_chat_desc', href: '/chat' },
  { icon: MapPin,        color: 'bg-orange-100 text-orange-500', titleKey: 'feat_nearby_title', descKey: 'feat_nearby_desc', href: '/nearby-care' },
  { icon: BookOpen,      color: 'bg-rose-100 text-rose-600', titleKey: 'feat_guide_title', descKey: 'feat_guide_desc', href: '/pregnancy-guide' },
  { icon: FileText,      color: 'bg-amber-100 text-amber-600', titleKey: 'feat_doctor_title', descKey: 'feat_doctor_desc', href: '/journey' },
];

// ─── Trimester Data ───────────────────────────────────────────────────────────
const TRIMESTER_CONFIG = [
  { numKey: 'tri1_num', labelKey: 'tri1_label', subKey: 'tri1_sub', descKey: 'tri1_desc', color: 'bg-pink-100 border-pink-300', numColor: 'bg-primary text-white' },
  { numKey: 'tri2_num', labelKey: 'tri2_label', subKey: 'tri2_sub', descKey: 'tri2_desc', color: 'bg-orange-50 border-orange-200', numColor: 'bg-secondary text-white' },
  { numKey: 'tri3_num', labelKey: 'tri3_label', subKey: 'tri3_sub', descKey: 'tri3_desc', color: 'bg-amber-50 border-amber-200', numColor: 'bg-accent text-white' },
];

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function HomePage() {
  const { t } = useTranslation();
  return (
    <>
      <title>MaitriBandhan – हर माँ तक सही देखभाल</title>
      <meta
        name="description"
        content="MaitriBandhan is a maternal care platform for Indian mothers. Get pregnancy guidance, nearby care, Hindi chat support, and doctor note analysis."
      />

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section
        className="relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #FCE4EC 0%, #FFDAB9 50%, #FDF3E7 100%)' }}
      >
        {/* Blobs */}
        <FloatingBlob className="w-72 h-72 top-[-60px] left-[-60px]" style={{ background: '#F9A8C9' }} delay={0} duration={12} />
        <FloatingBlob className="w-56 h-56 top-20 right-10" style={{ background: '#FBBF8A' }} delay={2} duration={9} />
        <FloatingBlob className="w-40 h-40 bottom-10 left-1/3" style={{ background: '#F48FB1' }} delay={4} duration={11} />

        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            {/* Left — Text */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="relative z-10"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
                className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/70 rounded-full border border-pink-200 mb-5 shadow-sm"
              >
                <Heart size={14} className="text-primary fill-primary" />
                <span className="text-xs font-medium text-primary" style={{ fontFamily: "'Hind', sans-serif" }}>
                  {t('hero_badge_text')}
                </span>
              </motion.div>

              <h1
                className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-4 text-foreground"
                style={{ fontFamily: "'Hind', sans-serif", lineHeight: '1.3' }}
              >
                {t('hero_h1_1')}
                <br />
                <span className="text-primary">{t('hero_h1_2')}</span>
                <br />
                {t('hero_h1_3')}
              </h1>

              <p
                className="text-base md:text-lg text-muted-foreground mb-3 leading-relaxed max-w-md"
                style={{ fontFamily: "'Hind', sans-serif" }}
              >
                {t('hero_sub_main')}
              </p>
              <p className="text-sm text-muted-foreground mb-8" style={{ fontFamily: "'Hind', sans-serif" }}>
                <em>{t('hero_sub_en_line')}</em>
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    to="/journey"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-primary text-white rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 text-base"
                    style={{ fontFamily: "'Hind', sans-serif" }}
                  >
                    <Heart size={18} className="fill-white" />
                    {t('hero_cta_start')}
                  </Link>
                </motion.div>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    to="/nearby-care"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white text-primary rounded-2xl font-semibold border-2 border-primary/30 hover:border-primary hover:shadow-md transition-all duration-200 text-base"
                    style={{ fontFamily: "'Hind', sans-serif" }}
                  >
                    <MapPin size={18} />
                    {t('hero_cta_nearby')}
                  </Link>
                </motion.div>
              </div>

              {/* Trust badges */}
              <div className="flex items-center gap-4 mt-8">
                {[
                  { val: t('hero_stat_mothers_val'), labelKey: 'hero_stat_mothers' },
                  { val: t('hero_stat_centers_val'), labelKey: 'hero_stat_centers' },
                  { val: t('hero_stat_support_val'), labelKey: 'hero_stat_support' },
                ].map((b) => (
                  <div key={b.labelKey} className="text-center">
                    <p className="text-lg font-bold text-primary" style={{ fontFamily: "'Poppins', sans-serif" }}>
                      {b.val}
                    </p>
                    <p className="text-xs text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                      {t(b.labelKey)}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right — Image */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: 'easeOut' }}
              className="relative flex justify-center"
            >
              <div className="relative w-72 h-80 md:w-80 md:h-96 lg:w-96 lg:h-[480px]">
                {/* Decorative ring */}
                <div className="absolute inset-0 rounded-[40px] bg-gradient-to-br from-pink-200 to-orange-200 rotate-3 opacity-60" />
                <img
                  src="/airo-assets/images/pages/home/1.jpeg"
                  alt="गर्भवती माँ — maternal care"
                  className="relative z-10 w-full h-full object-cover rounded-[36px] shadow-2xl"
                />
                {/* Floating card */}
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -bottom-4 -left-6 z-20 bg-white rounded-2xl px-4 py-3 shadow-xl border border-pink-100"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <Star size={14} className="text-primary fill-primary" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                        {t('hero_floating_card_hi')}
                      </p>
                      <p className="text-[10px] text-muted-foreground">{t('hero_floating_card_en')}</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>

        <WaveDivider fill="#FFFFFF" fromFill="transparent" />
      </section>

      {/* ── PERSONALIZATION BANNER (shown if user registered) ─────────────── */}
      <div className="bg-white pb-4">
        <PersonalizationBanner />
      </div>

      {/* ── FEATURES ─────────────────────────────────────────────────────── */}
      <section className="bg-white py-16 md:py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="text-center mb-12"
          >
            <h2
              className="text-3xl md:text-4xl font-bold text-foreground mb-3"
              style={{ fontFamily: "'Hind', sans-serif" }}
            >
              {t('features_heading')}
            </h2>
            <p className="text-muted-foreground text-base" style={{ fontFamily: "'Hind', sans-serif" }}>
              {t('features_subheading')}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {FEATURES_CONFIG.map((f, i) => (
              <motion.div
                key={f.titleKey}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.1, ease: 'easeOut' }}
              >
                <Link to={f.href} className="block group">
                  <motion.div
                    whileHover={{ y: -4, boxShadow: '0 12px 40px rgba(232,99,140,0.15)' }}
                    transition={{ duration: 0.2 }}
                    className="bg-white rounded-3xl p-6 border border-border shadow-sm hover:border-primary/30 transition-colors duration-200 h-full"
                  >
                    <div className={`w-12 h-12 rounded-2xl ${f.color} flex items-center justify-center mb-4`}>
                      <f.icon size={22} />
                    </div>
                    <h3
                      className="text-lg font-bold text-foreground mb-2"
                      style={{ fontFamily: "'Hind', sans-serif" }}
                    >
                      {t(f.titleKey)}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed" style={{ fontFamily: "'Hind', sans-serif" }}>
                      {t(f.descKey)}
                    </p>
                    <div className="flex items-center gap-1 mt-4 text-primary text-sm font-medium group-hover:gap-2 transition-all">
                      <span style={{ fontFamily: "'Hind', sans-serif" }}>{t('feat_learn_btn')}</span>
                      <ChevronRight size={14} />
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TRIMESTER JOURNEY PREVIEW ─────────────────────────────────────── */}
      <div style={{ background: '#FFFFFF' }}>
        <WaveDivider fill="#FFF5F7" fromFill="#FFFFFF" />
      </div>

      <section style={{ background: '#FFF5F7' }} className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="text-center mb-12"
          >
            <h2
              className="text-3xl md:text-4xl font-bold text-foreground mb-3"
              style={{ fontFamily: "'Hind', sans-serif" }}
            >
              {t('tri_section_title')}
            </h2>
            <p className="text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
              {t('tri_section_sub')}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto relative">
            {/* Connecting line (desktop) */}
            <div className="hidden md:block absolute top-10 left-[16.5%] right-[16.5%] h-0.5 bg-gradient-to-r from-primary via-secondary to-accent opacity-30" />

            {TRIMESTER_CONFIG.map((tri, i) => (
              <motion.div
                key={tri.numKey}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.12, ease: 'easeOut' }}
                className={`rounded-3xl p-6 border-2 ${tri.color} relative`}
              >
                <div
                  className={`w-12 h-12 rounded-full ${tri.numColor} flex items-center justify-center text-xl font-bold mb-4 shadow-md`}
                  style={{ fontFamily: "'Hind', sans-serif" }}
                >
                  {t(tri.numKey)}
                </div>
                <h3
                  className="text-lg font-bold text-foreground mb-1"
                  style={{ fontFamily: "'Hind', sans-serif" }}
                >
                  {t(tri.labelKey)}
                </h3>
                <p className="text-xs text-muted-foreground mb-3 font-medium" style={{ fontFamily: "'Hind', sans-serif" }}>
                  {t(tri.subKey)}
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed" style={{ fontFamily: "'Hind', sans-serif" }}>
                  {t(tri.descKey)}
                </p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="text-center mt-8"
          >
            <Link
              to="/pregnancy-guide"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary rounded-2xl font-semibold border-2 border-primary/20 hover:border-primary hover:shadow-md transition-all duration-200 text-sm"
              style={{ fontFamily: "'Hind', sans-serif" }}
            >
              {t('tri_guide_btn')}
              <ChevronRight size={16} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── MONTHLY GUIDANCE ─────────────────────────────────────────── */}
      <div style={{ background: '#FFF5F7' }}>
        <WaveDivider fill="#FFFFFF" fromFill="#FFF5F7" />
      </div>
      <MonthlyGuidance />

      {/* ── EMOTIONAL QUOTE SECTION ───────────────────────────────────────── */}
      <div style={{ background: '#FFF5F7' }}>
        <WaveDivider fill="#FFF0E6" fromFill="#FFF5F7" />
      </div>

      <section style={{ background: '#FFF0E6' }} className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center max-w-5xl mx-auto">
            {/* Image */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="relative"
            >
              <div className="relative rounded-[40px] overflow-hidden shadow-2xl aspect-[4/3]">
                <img
                  src="/airo-assets/images/pages/home/2.jpg"
                  alt="माँ और शिशु — mother and child"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-pink-900/20 to-transparent" />
              </div>
              {/* Decorative blob */}
              <div className="absolute -bottom-6 -right-6 w-32 h-32 rounded-full bg-primary/10 blur-2xl" />
            </motion.div>

            {/* Quote */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
            >
              <div className="text-5xl text-primary/30 font-serif leading-none mb-2">"</div>
              <blockquote
                className="text-2xl md:text-3xl font-bold text-foreground leading-relaxed mb-4"
                style={{ fontFamily: "'Hind', sans-serif" }}
              >
                {t('quote_section_text')}
              </blockquote>
              <p className="text-base text-muted-foreground mb-6" style={{ fontFamily: "'Hind', sans-serif" }}>
                {t('quote_section_sub')}
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Heart size={18} className="text-primary fill-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                    {t('quote_section_team')}
                  </p>
                  <p className="text-xs text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                    {t('quote_section_tagline')}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── CTA SECTION ──────────────────────────────────────────────────── */}
      {/* Pregnancy Timeline */}
      <div style={{ background: '#FFF0E6' }}>
        <WaveDivider fill="#FAFAFA" fromFill="#FFF0E6" />
      </div>
      <PregnancyTimeline />

      {/* Impact Stats */}
      <div style={{ background: '#FAFAFA' }}>
        <WaveDivider fill="#FDF3E7" fromFill="#FAFAFA" />
      </div>
      <ImpactStats />

      <div style={{ background: '#FDF3E7' }}>
        <WaveDivider fill="#FCE4EC" fromFill="#FDF3E7" />
      </div>

      <section style={{ background: '#FCE4EC' }} className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center max-w-5xl mx-auto">
            {/* Text */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            >
              <h2
                className="text-3xl md:text-4xl font-bold text-foreground mb-4 leading-snug"
                style={{ fontFamily: "'Hind', sans-serif" }}
              >
                {t('cta_section_h2_1')}
                <br />
                <span className="text-primary">{t('cta_section_h2_2')}</span>
              </h2>
              <p className="text-base text-muted-foreground mb-6 leading-relaxed" style={{ fontFamily: "'Hind', sans-serif" }}>
                {t('cta_section_desc')}
              </p>
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/journey"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-accent text-white rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all duration-200 text-base"
                  style={{ fontFamily: "'Hind', sans-serif", background: '#C2185B' }}
                >
                  <Heart size={18} className="fill-white" />
                  {t('cta_section_btn')}
                </Link>
              </motion.div>
              <p className="text-xs text-muted-foreground mt-3" style={{ fontFamily: "'Hind', sans-serif" }}>
                {t('cta_section_badges')}
              </p>
            </motion.div>

            {/* Decorative illustration */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
              className="flex justify-center"
            >
              <div className="relative w-64 h-64">
                {/* Concentric circles */}
                <div className="absolute inset-0 rounded-full border-4 border-primary/10 animate-pulse" />
                <div className="absolute inset-6 rounded-full border-4 border-primary/15" />
                <div className="absolute inset-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <div className="text-center">
                    <Heart size={40} className="text-primary fill-primary mx-auto mb-2" />
                    <p className="text-sm font-bold text-primary" style={{ fontFamily: "'Hind', sans-serif" }}>
                      {t('cta_section_care')}
                    </p>
                    <p className="text-xs text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                      {t('cta_section_priority')}
                    </p>
                  </div>
                </div>
                {/* Orbiting dots */}
                {[0, 60, 120, 180, 240, 300].map((deg, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-3 h-3 rounded-full bg-primary/40"
                    style={{
                      top: `${50 - 44 * Math.cos((deg * Math.PI) / 180)}%`,
                      left: `${50 + 44 * Math.sin((deg * Math.PI) / 180)}%`,
                    }}
                    animate={{ scale: [1, 1.4, 1] }}
                    transition={{ duration: 2, delay: i * 0.3, repeat: Infinity, ease: 'easeInOut' }}
                  />
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Bottom wave into footer */}
      <div style={{ background: '#FCE4EC' }}>
        <WaveDivider fill="#FDF3E7" fromFill="#FCE4EC" />
      </div>
    </>
  );
}
