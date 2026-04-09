import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { Send, Bot, User, Heart, Loader2, MessageCircle, Mic, MicOff } from 'lucide-react';
import { getRuleBasedResponse } from '../lib/chatResponses';
import { getLinkedDoctorNote } from '../lib/doctorNoteStorage';

// Web Speech API type declarations
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}
interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}
interface SpeechRecognitionResult {
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
  readonly isFinal: boolean;
}
interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}
interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: Event) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  }
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const SUGGESTED_QUESTIONS_HI = [
  'पहली तिमाही में क्या खाना चाहिए?',
  'गर्भावस्था में उल्टी कम कैसे करें?',
  'कौन से व्यायाम सुरक्षित हैं?',
  'डॉक्टर से कब मिलना चाहिए?',
  'शिशु की हलचल कब महसूस होती है?',
  'प्रसव के लक्षण क्या हैं?',
];

const SUGGESTED_QUESTIONS_EN = [
  'What to eat in the first trimester?',
  'How to reduce morning sickness?',
  'Which exercises are safe during pregnancy?',
  'When should I see a doctor?',
  'When do I feel baby movements?',
  'What are signs of labor?',
];

export default function ChatPage() {
  const { t, i18n } = useTranslation();
  const isHindi = i18n.language === 'hi';
  const suggestions = isHindi ? SUGGESTED_QUESTIONS_HI : SUGGESTED_QUESTIONS_EN;

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      content: t('chat_welcome'),
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSpeechSupported(!!SR);
  }, []);

  const startRecording = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const recognition = new SR();
    recognition.lang = isHindi ? 'hi-IN' : 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      setInput(prev => prev + transcript);
    };
    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  }, [isHindi]);

  const stopRecording = useCallback(() => {
    recognitionRef.current?.stop();
    setIsRecording(false);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    // Tiny artificial delay so the typing indicator feels natural
    await new Promise(res => setTimeout(res, 400));

    // Get linked doctor note for context
    const doctorNote = getLinkedDoctorNote();
    const reply = getRuleBasedResponse(text.trim(), i18n.language, doctorNote || undefined);
    
    setMessages(prev => [...prev, {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: reply,
      timestamp: new Date(),
    }]);
    setLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <>
      <title>{t('chat_title')} — MaitriBandhan</title>
      <meta name="description" content="Hindi pregnancy chat assistant powered by AI." />

      <div className="flex flex-col h-[calc(100vh-64px)]" style={{ background: '#FFF5F7' }}>
        {/* Header */}
        <div className="bg-white border-b border-border px-4 py-4 flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Bot size={20} className="text-primary" />
          </div>
          <div>
            <h1 className="font-bold text-foreground text-base" style={{ fontFamily: "'Hind', sans-serif" }}>
              {t('chat_title')}
            </h1>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <p className="text-xs text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                {t('chat_sub')}
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {/* Suggested questions (shown when only welcome message) */}
          {messages.length === 1 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="mb-4"
            >
              <p className="text-xs text-muted-foreground mb-2 font-medium" style={{ fontFamily: "'Hind', sans-serif" }}>
                {t('chat_suggestions')}:
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(q)}
                    className="px-3 py-1.5 bg-white rounded-full text-xs text-primary border border-primary/20 hover:bg-primary/5 hover:border-primary/40 transition-all shadow-sm"
                    style={{ fontFamily: "'Hind', sans-serif" }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === 'assistant' ? 'bg-primary/10' : 'bg-secondary/20'
                }`}>
                  {msg.role === 'assistant'
                    ? <Heart size={14} className="text-primary fill-primary" />
                    : <User size={14} className="text-secondary" />
                  }
                </div>

                {/* Bubble */}
                <div className={`max-w-[75%] rounded-2xl px-4 py-3 shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-primary text-white rounded-tr-sm'
                    : 'bg-white text-foreground rounded-tl-sm border border-pink-100'
                }`}>
                  <p
                    className="text-sm leading-relaxed whitespace-pre-wrap"
                    style={{ fontFamily: "'Hind', sans-serif" }}
                  >
                    {msg.content}
                  </p>
                  <p className={`text-[10px] mt-1 ${msg.role === 'user' ? 'text-white/60' : 'text-muted-foreground'}`}>
                    {msg.timestamp.toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing indicator */}
          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-3"
            >
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Heart size={14} className="text-primary fill-primary" />
              </div>
              <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 border border-pink-100 shadow-sm flex items-center gap-2">
                <Loader2 size={14} className="text-primary animate-spin" />
                <span className="text-sm text-muted-foreground" style={{ fontFamily: "'Hind', sans-serif" }}>
                  {t('chat_thinking')}
                </span>
              </div>
            </motion.div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="bg-white border-t border-border px-4 py-3">
          <div className="flex gap-2 items-end max-w-3xl mx-auto">
            {/* Mic button */}
            {speechSupported && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={isRecording ? stopRecording : startRecording}
                className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-sm transition-all shrink-0 ${
                  isRecording
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary'
                }`}
                title={isRecording ? (isHindi ? 'रोकें' : 'Stop') : (isHindi ? 'बोलें' : 'Speak')}
              >
                {isRecording ? <MicOff size={16} /> : <Mic size={16} />}
              </motion.button>
            )}
            <div className="flex-1 relative">
              {isRecording && (
                <div className="absolute -top-7 left-0 flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-xs text-red-500 font-medium" style={{ fontFamily: "'Hind', sans-serif" }}>
                    {isHindi ? t('chat_listening') : t('chat_listening')}
                  </span>
                </div>
              )}
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t('chat_placeholder')}
                rows={1}
                className="w-full px-4 py-3 rounded-2xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-none text-sm"
                style={{ fontFamily: "'Hind', sans-serif", maxHeight: '120px' }}
              />
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || loading}
              className="w-11 h-11 rounded-2xl bg-primary text-white flex items-center justify-center shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <Send size={16} />
            </motion.button>
          </div>
          <p className="text-center text-[10px] text-muted-foreground mt-2" style={{ fontFamily: "'Hind', sans-serif" }}>
            <MessageCircle size={10} className="inline mr-1" />
            {t('chat_disclaimer')}
          </p>
        </div>
      </div>
    </>
  );
}
