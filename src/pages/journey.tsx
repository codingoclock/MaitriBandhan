import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import {
  Upload, FileText, AlertTriangle, CheckCircle2,
  Heart, ChevronDown, Loader2, X, User, MapPin, Phone, Calendar,
  Eye,
} from 'lucide-react';
import { saveDoctorNote, linkDoctorNoteToProfile } from '@/lib/doctorNoteStorage';

interface FormData {
  name: string;
  age: string;
  location: string;
  pregnancyMonth: string;
  phone: string;
}

interface AnalysisResult {
  note_id?: string;
  extracted_text: string;
  summary: string;
  instructions: string[];
  warnings: string[];
  conditions: string[];
  key_points?: string[];
  fileName: string;
  uploadedAt: string;
}

const MONTHS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export default function JourneyPage() {
  const { t } = useTranslation();
  const [step, setStep] = useState<'form' | 'upload' | 'done'>('form');
  const [form, setForm] = useState<FormData>({ name: '', age: '', location: '', pregnancyMonth: '', phone: '' });
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.age || !form.pregnancyMonth) return;
    setStep('upload');
  };

  const handleFile = (f: File) => {
    setFile(f);
    setResult(null);
    setError('');
    if (f.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(f);
    } else {
      setPreview(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const compressImage = (file: File, quality: number = 0.7): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Resize if too large (max 1600px width)
          if (width > 1600) {
            height = (height * 1600) / width;
            width = 1600;
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Failed to get canvas context'));
            return;
          }
          
          ctx.drawImage(img, 0, 0, width, height);
          const base64 = canvas.toDataURL('image/jpeg', quality).split(',')[1];
          resolve(base64);
        };
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = event.target?.result as string;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setAnalyzing(true);
    setError('');
    try {
      console.log(`📦 Compressing image (${(file.size / 1024 / 1024).toFixed(2)}MB)...`);
      
      // Compress image before sending
      const base64String = await compressImage(file, 0.75);
      
      const payload = {
        file_base64: base64String,
        file_name: file.name,
        file_mime: 'image/jpeg',
        patient_name: form.name,
        pregnancy_month: form.pregnancyMonth ? parseInt(form.pregnancyMonth) : null,
      };

      console.log(`📤 Sending compressed image (base64: ${(base64String.length / 1024 / 1024).toFixed(2)}MB)...`);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 180000); // 3 minute timeout
      
      const res = await fetch('/api/analyze-doctor-note', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      const data = await res.json();
      console.log('📥 Response:', data);
      
      if (!res.ok) throw new Error(data.error || 'Analysis failed');
      
      // Save doctor note to storage and link to user profile
      const savedNote = saveDoctorNote({
        rawText: data.extracted_text || data.rawText || '',
        summary: data.summary,
        instructions: data.instructions || [],
        warnings: data.warnings || [],
        conditions: data.conditions || [],
        fileName: data.fileName || file.name,
        uploadedAt: data.uploadedAt,
      });
      linkDoctorNoteToProfile(savedNote.id);
      
      setResult(data);
      setStep('done');
    } catch (err: unknown) {
      console.error('❌ Analysis error:', err);
      let msg = '';
      if (err instanceof Error) {
        if (err.name === 'AbortError') {
          msg = 'Request took too long. Please try with a smaller image or try again later.';
        } else {
          msg = err.message;
        }
      } else {
        msg = 'Unknown error';
      }
      setError(msg.includes('API') ? t('journey_api_missing') : msg);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <>
      <title>यात्रा शुरू करें — MaitriBandhan</title>
      <meta name="description" content="Register and start your pregnancy journey with MaitriBandhan." />

      <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #FCE4EC 0%, #FFF0E6 100%)' }}>
        <div className="container mx-auto px-4 py-12 max-w-2xl">

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="text-center mb-10"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <Heart size={28} className="text-primary fill-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2" style={{ fontFamily: "'Hind', sans-serif" }}>
              {t('journey_title')}
            </h1>
            <p className="text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
              {t('journey_sub')}
            </p>

            {/* Steps */}
            <div className="flex items-center justify-center gap-3 mt-6">
              {['form', 'upload', 'done'].map((s, i) => (
                <React.Fragment key={s}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                    step === s ? 'bg-primary text-white shadow-md' :
                    ['form', 'upload', 'done'].indexOf(step) > i ? 'bg-primary/20 text-primary' : 'bg-white text-muted-foreground border border-border'
                  }`} style={{ fontFamily: "'Poppins', sans-serif" }}>
                    {['form', 'upload', 'done'].indexOf(step) > i ? <CheckCircle2 size={16} /> : i + 1}
                  </div>
                  {i < 2 && <div className={`h-0.5 w-10 transition-all ${['form', 'upload', 'done'].indexOf(step) > i ? 'bg-primary' : 'bg-border'}`} />}
                </React.Fragment>
              ))}
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            {/* ── STEP 1: FORM ── */}
            {step === 'form' && (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              >
                <div className="bg-white rounded-3xl shadow-xl p-8 border border-pink-100">
                  <form onSubmit={handleFormSubmit} className="space-y-5">
                    {/* Name */}
                    <div>
                      <label className="block text-sm font-semibold text-foreground mb-1.5" style={{ fontFamily: "'Hind', sans-serif" }}>
                        <User size={14} className="inline mr-1" />{t('journey_name')} *
                      </label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                        placeholder={t('journey_name_ph')}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                        style={{ fontFamily: "'Hind', sans-serif" }}
                      />
                    </div>

                    {/* Age + Month */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-foreground mb-1.5" style={{ fontFamily: "'Hind', sans-serif" }}>
                          {t('journey_age')} *
                        </label>
                        <input
                          type="number"
                          value={form.age}
                          onChange={e => setForm(f => ({ ...f, age: e.target.value }))}
                          placeholder={t('journey_age_ph')}
                          min="15" max="55"
                          required
                          className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                          style={{ fontFamily: "'Hind', sans-serif" }}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-foreground mb-1.5" style={{ fontFamily: "'Hind', sans-serif" }}>
                          <Calendar size={14} className="inline mr-1" />{t('journey_month')} *
                        </label>
                        <div className="relative">
                          <select
                            value={form.pregnancyMonth}
                            onChange={e => setForm(f => ({ ...f, pregnancyMonth: e.target.value }))}
                            required
                            className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all appearance-none"
                            style={{ fontFamily: "'Hind', sans-serif" }}
                          >
                            <option value="">{t('journey_month_ph')}</option>
                            {MONTHS.map(m => (
                              <option key={m} value={m}>{m}</option>
                            ))}
                          </select>
                          <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                        </div>
                      </div>
                    </div>

                    {/* Location */}
                    <div>
                      <label className="block text-sm font-semibold text-foreground mb-1.5" style={{ fontFamily: "'Hind', sans-serif" }}>
                        <MapPin size={14} className="inline mr-1" />{t('journey_location')}
                      </label>
                      <input
                        type="text"
                        value={form.location}
                        onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                        placeholder={t('journey_location_ph')}
                        className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                        style={{ fontFamily: "'Hind', sans-serif" }}
                      />
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-semibold text-foreground mb-1.5" style={{ fontFamily: "'Hind', sans-serif" }}>
                        <Phone size={14} className="inline mr-1" />{t('journey_phone')}
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                        placeholder={t('journey_phone_ph')}
                        className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                        style={{ fontFamily: "'Hind', sans-serif" }}
                      />
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-base shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2"
                      style={{ fontFamily: "'Hind', sans-serif" }}
                    >
                      <Heart size={18} className="fill-white" />
                      {t('journey_submit')}
                    </motion.button>
                  </form>
                </div>
              </motion.div>
            )}

            {/* ── STEP 2: UPLOAD ── */}
            {step === 'upload' && (
              <motion.div
                key="upload"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              >
                <div className="bg-white rounded-3xl shadow-xl p-8 border border-pink-100">
                  <h2 className="text-xl font-bold text-foreground mb-1" style={{ fontFamily: "'Hind', sans-serif" }}>
                    {t('journey_upload_title')}
                  </h2>
                  <p className="text-sm text-muted-foreground mb-6" style={{ fontFamily: "'Hind', sans-serif" }}>
                    {t('journey_upload_sub')}
                  </p>

                  {/* Drop Zone */}
                  <div
                    onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileRef.current?.click()}
                    className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 ${
                      dragOver ? 'border-primary bg-primary/5' : file ? 'border-primary/40 bg-primary/3' : 'border-border hover:border-primary/40 hover:bg-muted/30'
                    }`}
                  >
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*,.pdf"
                      className="hidden"
                      onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
                    />

                    {preview ? (
                      <div className="relative">
                        <img src={preview} alt="Preview" className="max-h-48 mx-auto rounded-xl object-contain" />
                        <button
                          onClick={e => { e.stopPropagation(); setFile(null); setPreview(null); setResult(null); }}
                          className="absolute -top-2 -right-2 w-7 h-7 bg-destructive text-white rounded-full flex items-center justify-center shadow-md"
                        >
                          <X size={14} />
                        </button>
                        <p className="text-sm text-primary font-medium mt-3" style={{ fontFamily: "'Hind', sans-serif" }}>
                          {file?.name}
                        </p>
                      </div>
                    ) : file ? (
                      <div className="flex flex-col items-center gap-2">
                        <FileText size={40} className="text-primary" />
                        <p className="text-sm font-medium text-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>{file.name}</p>
                        <button
                      onClick={e => { e.stopPropagation(); setFile(null); setResult(null); }}
                      className="text-xs text-destructive"
                    >
                      {t('journey_remove')}
                    </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                          <Upload size={28} className="text-primary" />
                        </div>
                        <p className="text-base font-semibold text-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                          {t('journey_upload_btn')}
                        </p>
                        <p className="text-xs text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                          {t('journey_upload_hint')}
                        </p>
                      </div>
                    )}
                  </div>

                  {error && (
                    <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-xl flex items-start gap-2">
                      <AlertTriangle size={16} className="text-destructive mt-0.5 shrink-0" />
                      <p className="text-sm text-destructive" style={{ fontFamily: "'Hind', sans-serif" }}>{error}</p>
                    </div>
                  )}

                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => setStep('form')}
                      className="flex-1 py-3 rounded-2xl border-2 border-border text-muted-foreground font-semibold hover:border-primary/30 transition-all"
                      style={{ fontFamily: "'Hind', sans-serif" }}
                    >
                      {t('journey_back')}
                    </button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleAnalyze}
                      disabled={!file || analyzing}
                      className="flex-[2] py-3 bg-primary text-white rounded-2xl font-bold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
                      style={{ fontFamily: "'Hind', sans-serif" }}
                    >
                      {analyzing ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          <span>{t('journey_analyzing')} 📖</span>
                        </>
                      ) : (
                        <><FileText size={18} />{t('journey_analyze')}</>
                      )}
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP 3: RESULT ── */}
            {step === 'done' && result && (
              <motion.div
                key="done"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="space-y-4"
              >
                {/* Success banner */}
                <div className="bg-white rounded-3xl shadow-xl p-6 border border-green-100 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={24} className="text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                      {t('journey_result_title')}
                    </h2>
                    <p className="text-sm text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                      {t('journey_result_sub')}
                    </p>
                  </div>
                </div>

                {/* Summary */}
                <div className="bg-white rounded-3xl shadow-lg p-6 border border-pink-100">
                  <h3 className="font-bold text-foreground mb-3 flex items-center gap-2" style={{ fontFamily: "'Hind', sans-serif" }}>
                    <FileText size={18} className="text-primary" />
                    {t('journey_summary_label')}
                  </h3>
                  <p className="text-sm text-foreground leading-relaxed" style={{ fontFamily: "'Hind', sans-serif" }}>
                    {result.summary}
                  </p>
                </div>

                {/* Detected Conditions */}
                {result.conditions && result.conditions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                    className="bg-white rounded-3xl shadow-lg p-6 border border-purple-100"
                  >
                    <h3 className="font-bold text-foreground mb-3 flex items-center gap-2" style={{ fontFamily: "'Hind', sans-serif" }}>
                      <AlertTriangle size={18} className="text-purple-600" />
                      स्वास्थ्य स्थितियां (Health Conditions)
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {result.conditions.map((cond, i) => (
                        <motion.div
                          key={i}
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ delay: i * 0.05 }}
                          className="px-3 py-1.5 bg-purple-100 text-purple-700 text-sm rounded-full font-medium"
                          style={{ fontFamily: "'Hind', sans-serif" }}
                        >
                          🏥 {cond.replace(/_/g, ' ')}
                        </motion.div>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground mt-3" style={{ fontFamily: "'Hind', sans-serif" }}>
                      ℹ️ ये स्थितियां आपके गर्भावस्था के दौरान आपके स्वास्थ्य को बेहतर तरीके से समझने में मदद करती हैं।
                    </p>
                  </motion.div>
                )}

                {/* Raw Extracted Text (Collapsible) */}
                {result.rawText && (
                  <details className="bg-white rounded-3xl shadow-lg border border-slate-200">
                    <summary className="p-6 cursor-pointer font-bold text-foreground flex items-center gap-2 hover:bg-slate-50 rounded-3xl"
                      style={{ fontFamily: "'Hind', sans-serif" }}>
                      <Eye size={18} className="text-slate-600" />
                      📄 डॉक्टर की नोट (Extracted Raw Text)
                      <span className="ml-auto text-xs text-muted-foreground">Click to expand</span>
                    </summary>
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      transition={{ duration: 0.3 }}
                      className="px-6 pb-6 border-t border-slate-200"
                    >
                      <p className="text-xs text-muted-foreground bg-slate-50 p-4 rounded-xl whitespace-pre-wrap break-words max-h-48 overflow-y-auto"
                        style={{ fontFamily: "'Fira Code', monospace" }}>
                        {result.rawText}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        💾 यह पाठ आपके प्रोफाइल में सहेजा गया है और भविष्य में संदर्भ के लिए उपलब्ध होगा।
                      </p>
                    </motion.div>
                  </details>
                )}

                {/* Instructions */}
                {result.instructions.length > 0 && (
                  <div className="bg-white rounded-3xl shadow-lg p-6 border border-blue-100">
                    <h3 className="font-bold text-foreground mb-3 flex items-center gap-2" style={{ fontFamily: "'Hind', sans-serif" }}>
                      <CheckCircle2 size={18} className="text-blue-500" />
                      {t('journey_key_instructions')}
                    </h3>
                    <ul className="space-y-2">
                      {result.instructions.map((inst, i) => (
                        <motion.li
                          key={i}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="flex items-start gap-2 text-sm text-foreground"
                          style={{ fontFamily: "'Hind', sans-serif" }}
                        >
                          <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">{i + 1}</span>
                          {inst}
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Warnings */}
                {result.warnings.length > 0 && (
                  <div className="bg-white rounded-3xl shadow-lg p-6 border border-orange-100">
                    <h3 className="font-bold text-foreground mb-3 flex items-center gap-2" style={{ fontFamily: "'Hind', sans-serif" }}>
                      <AlertTriangle size={18} className="text-orange-500" />
                      {t('journey_warnings')}
                    </h3>
                    <ul className="space-y-2">
                      {result.warnings.map((w, i) => (
                        <motion.li
                          key={i}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="flex items-start gap-2 text-sm text-foreground"
                          style={{ fontFamily: "'Hind', sans-serif" }}
                        >
                          <span className="w-2 h-2 rounded-full bg-orange-400 shrink-0 mt-1.5" />
                          {w}
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                )}

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => { setStep('upload'); setResult(null); setFile(null); setPreview(null); }}
                  className="w-full py-3 rounded-2xl border-2 border-primary/20 text-primary font-semibold hover:bg-primary/5 transition-all"
                  style={{ fontFamily: "'Hind', sans-serif" }}
                >
                  {t('journey_new_upload')}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
