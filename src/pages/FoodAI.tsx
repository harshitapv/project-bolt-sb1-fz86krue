import { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Bot, User, ArrowLeft, RefreshCw } from 'lucide-react';
import { useRouter } from '@/router/Router';
import { foodAI } from '@/services/agents';
import type { ChatMessage } from '@/types';

const SUGGESTED_PROMPTS = [
  'How much protein is in two eggs?',
  'What can I substitute for butter?',
  'How do I keep fried foods crispy?',
  'Why do we rest meat after cooking?',
  'Which oil has the highest smoke point?',
];

export default function FoodAI() {
  const { navigate } = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'assistant',
      text: 'Hello! I am your Chef Mate AI Food Assistant. Ask me anything about food, nutrition, culinary techniques, or ingredient science!',
      timestamp: 'Just now',
    },
  ]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking]);

  const sendQuestion = async (text: string) => {
    const q = text.trim();
    if (!q || thinking) return;

    setInput('');
    const userMsg: ChatMessage = {
      sender: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setThinking(true);

    const historyForAI = messages.map((m) => ({ sender: m.sender, text: m.text }));
    const res = await foodAI(q, historyForAI);

    const assistantMsg: ChatMessage = {
      sender: 'assistant',
      text: res.answer,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, assistantMsg]);
    setThinking(false);
  };

  const clearChat = () => {
    setMessages([
      {
        sender: 'assistant',
        text: 'Chat cleared! What food question would you like to explore next?',
        timestamp: 'Just now',
      },
    ]);
  };

  return (
    <div className="container-max section-pad py-10 sm:py-14">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1 text-xs text-forest-600 dark:text-cream-50/70 hover:text-forest-800 transition mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </button>
          <div className="flex items-center gap-2">
            <span className="grid place-items-center w-8 h-8 rounded-xl bg-forest-500 text-white shadow-soft">
              <Sparkles className="w-4.5 h-4.5" />
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-forest-900 dark:text-cream-50">
              Food AI Assistant
            </h1>
          </div>
        </div>

        <button
          onClick={clearChat}
          className="btn-ghost text-xs flex items-center gap-1.5 text-forest-600 dark:text-cream-50/80"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Reset Chat
        </button>
      </div>

      <div className="card p-4 sm:p-6 min-h-[500px] flex flex-col justify-between">
        {/* MESSAGES */}
        <div className="space-y-4 overflow-y-auto max-h-[520px] pr-2">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-full grid place-items-center shrink-0 ${
                  m.sender === 'user'
                    ? 'bg-forest-500 text-white'
                    : 'bg-amber-400 text-forest-950 font-bold'
                }`}
              >
                {m.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4.5 h-4.5" />}
              </div>
              <div
                className={`max-w-xl rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-forest-500 text-white rounded-tr-none'
                    : 'bg-forest-50 dark:bg-white/10 text-forest-900 dark:text-cream-50 border border-forest-100 dark:border-white/10 rounded-tl-none'
                }`}
              >
                <p>{m.text}</p>
                {m.timestamp && (
                  <span
                    className={`text-[10px] block mt-1 ${
                      m.sender === 'user' ? 'text-white/70 text-right' : 'text-forest-400 dark:text-cream-50/50'
                    }`}
                  >
                    {m.timestamp}
                  </span>
                )}
              </div>
            </div>
          ))}

          {thinking && (
            <div className="flex items-center gap-2 text-xs text-forest-500 dark:text-cream-50/60 animate-pulse">
              <Bot className="w-4 h-4" /> Chef Mate AI is thinking...
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* SUGGESTIONS & INPUT */}
        <div className="mt-6 space-y-3 pt-4 border-t border-forest-100 dark:border-white/10">
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_PROMPTS.map((p) => (
              <button
                key={p}
                onClick={() => sendQuestion(p)}
                className="chip text-xs hover:bg-forest-100 dark:hover:bg-white/20 transition cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Food AI a question..."
              className="flex-1 input-field py-3 text-sm"
              aria-label="Ask Food AI"
            />
            <button
              type="submit"
              disabled={!input.trim() || thinking}
              className="btn-primary py-3 px-5 text-sm"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
