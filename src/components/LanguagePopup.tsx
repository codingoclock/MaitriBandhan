import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { Heart, Globe } from 'lucide-react';

export default function LanguagePopup() {
  const { i18n } = useTranslation();
  const [visible, setVisible] = useState(false);
  const [selected, setSelected] = useState<'hi' | 'en'>('hi');

  useEffect(() => {
    const saved = localStorage.getItem('mb_lang');
    if (!saved) {
      setVisible(true);
      // Auto-close after 30 seconds with default selection
      const timeout = setTimeout(() => {
        handleContinueAuto('hi');
      }, 30000);
      
      return () => clearTimeout(timeout);
    } else {
      // Language already selected, don't show modal
      setVisible(false);
    }
  }, []);

  const handleContinueAuto = (lang: 'hi' | 'en') => {
    localStorage.setItem('mb_lang', lang);
    i18n.changeLanguage(lang);
    setVisible(false);
  };

  const handleContinue = () => {
    handleContinueAuto(selected);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: 'rgba(253, 243, 231, 0.92)', backdropFilter: 'blur(12px)' }}
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0, y: 30 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="bg-white rounded-3xl shadow-2xl p-8 max-w-sm w-full text-center border border-pink-100"
          >
            {/* Logo */}
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Heart size={32} className="text-primary fill-primary" />
              </div>
            </div>

            <h1
              className="text-2xl font-bold text-foreground mb-1"
              style={{ fontFamily: "'Poppins', sans-serif" }}
            >
              MaitriBandhan
            </h1>

            <div className="flex items-center justify-center gap-1 mb-6">
              <Globe size={14} className="text-muted-foreground" />
              <p className="text-sm text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                भाषा चुनें / Choose Language
              </p>
            </div>

            {/* Options */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {/* Hindi */}
              <button
                onClick={() => setSelected('hi')}
                className={`relative rounded-2xl p-4 border-2 transition-all duration-200 ${
                  selected === 'hi'
                    ? 'border-primary bg-primary/5 shadow-md'
                    : 'border-border hover:border-primary/40'
                }`}
              >
                {selected === 'hi' && (
                  <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-white" />
                  </div>
                )}
                <div className="text-3xl mb-2">🇮🇳</div>
                <p
                  className="text-lg font-bold text-foreground"
                  style={{ fontFamily: "'Hind', sans-serif" }}
                >
                  हिंदी
                </p>
                <p className="text-xs text-muted-foreground">Hindi</p>
              </button>

              {/* English */}
              <button
                onClick={() => setSelected('en')}
                className={`relative rounded-2xl p-4 border-2 transition-all duration-200 ${
                  selected === 'en'
                    ? 'border-primary bg-primary/5 shadow-md'
                    : 'border-border hover:border-primary/40'
                }`}
              >
                {selected === 'en' && (
                  <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-white" />
                  </div>
                )}
                <div className="text-3xl mb-2">🌐</div>
                <p
                  className="text-lg font-bold text-foreground"
                  style={{ fontFamily: "'Poppins', sans-serif" }}
                >
                  English
                </p>
                <p className="text-xs text-muted-foreground">अंग्रेज़ी</p>
              </button>
            </div>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleContinue}
              className="w-full py-3.5 bg-primary text-white rounded-2xl font-bold text-base shadow-lg hover:shadow-xl transition-all duration-200"
              style={{ fontFamily: "'Hind', sans-serif" }}
            >
              {selected === 'hi' ? 'जारी रखें →' : 'Continue →'}
            </motion.button>

            <p className="text-xs text-muted-foreground mt-3" style={{ fontFamily: "'Hind', sans-serif" }}>
              आप बाद में भाषा बदल सकती हैं / You can change language later
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
