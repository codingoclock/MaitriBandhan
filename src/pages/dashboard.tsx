import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadialBarChart, RadialBar, PolarAngleAxis,
} from 'recharts';
import { Bell, Plus, Trash2, CheckCircle2, BarChart3, Calendar, Heart, Star } from 'lucide-react';

interface Reminder {
  id: string;
  text: string;
  done: boolean;
  createdAt: string;
}

const WEEKLY_DATA = [
  { week: 'W1', weight: 52, bp: 80, mood: 7 },
  { week: 'W2', weight: 52.5, bp: 82, mood: 8 },
  { week: 'W3', weight: 53, bp: 79, mood: 6 },
  { week: 'W4', weight: 53.5, bp: 81, mood: 9 },
  { week: 'W5', weight: 54, bp: 83, mood: 8 },
  { week: 'W6', weight: 54.5, bp: 80, mood: 7 },
  { week: 'W7', weight: 55, bp: 82, mood: 9 },
  { week: 'W8', weight: 55.5, bp: 81, mood: 8 },
];

const MILESTONES = [
  { weekHi: 'सप्ताह 4', weekEn: 'Week 4', textHi: 'हृदय की धड़कन शुरू', textEn: 'Heart starts beating', done: true },
  { weekHi: 'सप्ताह 8', weekEn: 'Week 8', textHi: 'अंग विकास शुरू', textEn: 'Organ development begins', done: true },
  { weekHi: 'सप्ताह 12', weekEn: 'Week 12', textHi: 'पहली तिमाही पूरी', textEn: 'First trimester complete', done: true },
  { weekHi: 'सप्ताह 16', weekEn: 'Week 16', textHi: 'हलचल महसूस होना', textEn: 'Feel baby movements', done: false },
  { weekHi: 'सप्ताह 20', weekEn: 'Week 20', textHi: 'अल्ट्रासाउंड जाँच', textEn: 'Anatomy ultrasound', done: false },
  { weekHi: 'सप्ताह 28', weekEn: 'Week 28', textHi: 'तीसरी तिमाही शुरू', textEn: 'Third trimester begins', done: false },
  { weekHi: 'सप्ताह 40', weekEn: 'Week 40', textHi: 'प्रसव', textEn: 'Delivery', done: false },
];

const STORAGE_KEY = 'mb_reminders';

export default function DashboardPage() {
  const { t, i18n } = useTranslation();
  const isHindi = i18n.language === 'hi';
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [newReminder, setNewReminder] = useState('');
  const [currentWeek] = useState(12);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setReminders(JSON.parse(saved));
  }, []);

  const saveReminders = (list: Reminder[]) => {
    setReminders(list);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  };

  const addReminder = () => {
    if (!newReminder.trim()) return;
    const updated = [...reminders, {
      id: Date.now().toString(),
      text: newReminder.trim(),
      done: false,
      createdAt: new Date().toLocaleDateString('hi-IN'),
    }];
    saveReminders(updated);
    setNewReminder('');
  };

  const toggleReminder = (id: string) => {
    saveReminders(reminders.map(r => r.id === id ? { ...r, done: !r.done } : r));
  };

  const deleteReminder = (id: string) => {
    saveReminders(reminders.filter(r => r.id !== id));
  };

  const progress = Math.round((currentWeek / 40) * 100);
  const radialData = [{ name: 'progress', value: progress, fill: '#E8638C' }];

  return (
    <>
      <title>{t('dash_title')} — MaitriBandhan</title>
      <meta name="description" content="Track your pregnancy progress, health milestones and reminders." />

      <div style={{ background: '#FFF5F7' }} className="min-h-screen">
        {/* Header */}
        <div className="bg-white border-b border-border px-4 py-5 shadow-sm">
          <div className="container mx-auto max-w-5xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <BarChart3 size={20} className="text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                {t('dash_title')}
              </h1>
              <p className="text-sm text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                {t('dash_sub')}
              </p>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-5xl px-4 py-6 space-y-6">
          {/* Top row: Progress + Week */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Radial progress */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="bg-white rounded-3xl p-5 border border-border shadow-sm flex flex-col items-center"
            >
              <h3 className="font-bold text-foreground mb-3 text-sm" style={{ fontFamily: "'Hind', sans-serif" }}>
                {t('dash_progress')}
              </h3>
              <div className="w-32 h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart
                    innerRadius="70%"
                    outerRadius="100%"
                    data={radialData}
                    startAngle={90}
                    endAngle={-270}
                  >
                    <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                    <RadialBar dataKey="value" cornerRadius={10} background={{ fill: '#FCE4EC' }} />
                  </RadialBarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-2xl font-bold text-primary -mt-2" style={{ fontFamily: "'Poppins', sans-serif" }}>
                {progress}%
              </p>
              <p className="text-xs text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                {t('dash_week')} {currentWeek} / 40
              </p>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="md:col-span-2 grid grid-cols-2 gap-3"
            >
              {[
                { icon: Heart, label: isHindi ? 'वर्तमान सप्ताह' : 'Current Week', value: `${currentWeek}`, sub: isHindi ? 'सप्ताह' : 'weeks', color: 'text-pink-600', bg: 'bg-pink-100' },
                { icon: Calendar, label: isHindi ? 'अनुमानित प्रसव' : 'Expected Delivery', value: 'जुलाई 2026', sub: isHindi ? 'तारीख' : 'date', color: 'text-blue-600', bg: 'bg-blue-100' },
                { icon: Star, label: isHindi ? 'पूरे पड़ाव' : 'Milestones Done', value: `${MILESTONES.filter(m => m.done).length}/${MILESTONES.length}`, sub: isHindi ? 'पड़ाव' : 'milestones', color: 'text-amber-600', bg: 'bg-amber-100' },
                { icon: Bell, label: isHindi ? 'अनुस्मारक' : 'Reminders', value: `${reminders.filter(r => !r.done).length}`, sub: isHindi ? 'बाकी' : 'pending', color: 'text-green-600', bg: 'bg-green-100' },
              ].map((stat, i) => (
                <div key={i} className="bg-white rounded-2xl p-4 border border-border shadow-sm">
                  <div className={`w-9 h-9 rounded-xl ${stat.bg} flex items-center justify-center mb-2`}>
                    <stat.icon size={16} className={stat.color} />
                  </div>
                  <p className="text-xl font-bold text-foreground" style={{ fontFamily: "'Poppins', sans-serif" }}>
                    {stat.value}
                  </p>
                  <p className="text-xs text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                    {stat.label}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Health Chart */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-3xl p-5 border border-border shadow-sm"
          >
            <h3 className="font-bold text-foreground mb-4" style={{ fontFamily: "'Hind', sans-serif" }}>
              {t('dash_health_chart')}
            </h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={WEEKLY_DATA} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E8638C" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#E8638C" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F4A261" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#F4A261" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#FCE4EC" />
                  <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#7B5563' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#7B5563' }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #F9C8D8', fontFamily: "'Hind', sans-serif", fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="weight" stroke="#E8638C" strokeWidth={2} fill="url(#weightGrad)" name={isHindi ? 'वजन (kg)' : 'Weight (kg)'} />
                  <Area type="monotone" dataKey="mood" stroke="#F4A261" strokeWidth={2} fill="url(#moodGrad)" name={isHindi ? 'मूड स्कोर' : 'Mood Score'} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Bottom row: Milestones + Reminders */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Milestones */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="bg-white rounded-3xl p-5 border border-border shadow-sm"
            >
              <h3 className="font-bold text-foreground mb-4" style={{ fontFamily: "'Hind', sans-serif" }}>
                {t('dash_milestones')}
              </h3>
              <div className="space-y-3">
                {MILESTONES.map((m, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${m.done ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                      {m.done ? <CheckCircle2 size={14} /> : <span className="text-xs font-bold">{i + 1}</span>}
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${m.done ? 'text-foreground' : 'text-muted-foreground'}`} style={{ fontFamily: "'Hind', sans-serif" }}>
                        {isHindi ? m.textHi : m.textEn}
                      </p>
                      <p className="text-xs text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                        {isHindi ? m.weekHi : m.weekEn}
                      </p>
                    </div>
                    {m.done && <span className="text-xs text-green-600 font-medium" style={{ fontFamily: "'Hind', sans-serif" }}>✓</span>}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Reminders */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-white rounded-3xl p-5 border border-border shadow-sm"
            >
              <h3 className="font-bold text-foreground mb-4 flex items-center gap-2" style={{ fontFamily: "'Hind', sans-serif" }}>
                <Bell size={16} className="text-primary" />
                {t('dash_reminders')}
              </h3>

              {/* Add reminder */}
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={newReminder}
                  onChange={e => setNewReminder(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addReminder()}
                  placeholder={t('dash_reminder_ph')}
                  className="flex-1 px-3 py-2 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-sm"
                  style={{ fontFamily: "'Hind', sans-serif" }}
                />
                <button
                  onClick={addReminder}
                  className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center shadow-sm hover:shadow-md transition-all"
                >
                  <Plus size={16} />
                </button>
              </div>

              {/* List */}
              <div className="space-y-2 max-h-52 overflow-y-auto">
                {reminders.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4" style={{ fontFamily: "'Hind', sans-serif" }}>
                    {t('dash_no_reminders')}
                  </p>
                ) : reminders.map(r => (
                  <div key={r.id} className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all ${r.done ? 'bg-muted/50 border-transparent' : 'bg-background border-border'}`}>
                    <button onClick={() => toggleReminder(r.id)} className="shrink-0">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${r.done ? 'bg-primary border-primary' : 'border-border'}`}>
                        {r.done && <CheckCircle2 size={12} className="text-white" />}
                      </div>
                    </button>
                    <p className={`flex-1 text-sm ${r.done ? 'line-through text-muted-foreground' : 'text-foreground'}`} style={{ fontFamily: "'Hind', sans-serif" }}>
                      {r.text}
                    </p>
                    <button onClick={() => deleteReminder(r.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
}
