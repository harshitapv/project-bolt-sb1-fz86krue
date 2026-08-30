import { useState } from 'react';
import { ArrowLeft, ArrowRight, ChefHat, Check } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useRouter } from '@/router/Router';
import type { Preferences } from '@/types';
import { cn } from '@/utils/format';

interface Question {
  key: keyof Preferences;
  question: string;
  options: { label: string; value: string; emoji?: string }[];
}

const QUESTIONS: Question[] = [
  {
    key: 'mood',
    question: 'What are you in the mood for?',
    options: [
      { label: 'Comfort food', value: 'Comfort food', emoji: '🍛' },
      { label: 'Something healthy', value: 'Something healthy', emoji: '🥗' },
      { label: 'Something spicy', value: 'Something spicy', emoji: '🌶️' },
      { label: 'Something fun', value: 'Something fun', emoji: '🍝' },
      { label: 'Surprise me', value: 'Surprise me', emoji: '🤷' },
    ],
  },
  {
    key: 'time',
    question: 'How much time do you have?',
    options: [
      { label: '10 minutes', value: '10 minutes', emoji: '⚡' },
      { label: '20 minutes', value: '20 minutes', emoji: '⏱️' },
      { label: '30 minutes', value: '30 minutes', emoji: '🍳' },
      { label: "I've got time", value: "I've got time", emoji: '👨‍🍳' },
    ],
  },
  {
    key: 'diet',
    question: "What's your food preference?",
    options: [
      { label: 'Everything', value: 'Everything' },
      { label: 'Vegetarian', value: 'Vegetarian' },
      { label: 'Vegan', value: 'Vegan' },
      { label: 'High Protein', value: 'High Protein' },
      { label: 'Light Meal', value: 'Light Meal' },
    ],
  },
  {
    key: 'hunger',
    question: 'How hungry are you?',
    options: [
      { label: 'Light snack', value: 'Light snack' },
      { label: 'Normal meal', value: 'Normal meal' },
      { label: 'Very hungry', value: 'Very hungry' },
    ],
  },
  {
    key: 'shopping',
    question: 'How much extra shopping are you okay with?',
    options: [
      { label: 'Only what I have', value: 'Only what I have' },
      { label: 'One or two extra ingredients', value: 'One or two extra ingredients' },
      { label: "I'm okay buying ingredients", value: "I'm okay buying ingredients" },
    ],
  },
];

export default function PreferencesPage() {
  const { preferences, setPreferences, selectedIngredients } = useApp();
  const { navigate } = useRouter();
  const [idx, setIdx] = useState(0);
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');

  const q = QUESTIONS[idx];
  const current = preferences[q.key];
  const isLast = idx === QUESTIONS.length - 1;

  const pick = (value: string) => {
    setPreferences((p) => ({ ...p, [q.key]: value as never }));
    setTimeout(() => {
      if (isLast) {
        navigate('/results');
      } else {
        setDirection('forward');
        setIdx((i) => i + 1);
      }
    }, 220);
  };

  const back = () => {
    if (idx === 0) {
      navigate('/discover');
      return;
    }
    setDirection('back');
    setIdx((i) => i - 1);
  };

  const canProceed = !!current;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-cream-50 to-forest-50/30 dark:from-forest-950 dark:to-forest-950/90 py-10 sm:py-16">
      <div className="container-max section-pad">
        <div className="max-w-2xl mx-auto">
          <div className="text-center animate-fade-up">
            <div className="inline-flex items-center gap-2 text-forest-600">
              <span className="grid place-items-center w-10 h-10 rounded-2xl bg-forest-500 dark:bg-amber-400 text-white dark:text-forest-950 shadow-soft">
                <ChefHat className="w-5 h-5" />
              </span>
              <span className="font-display text-lg font-semibold text-forest-800 dark:text-cream-50">
                Chef Mate <span className="text-forest-500 dark:text-amber-400">AI</span>
              </span>
            </div>
            <h1 className="mt-4 font-display text-3xl sm:text-4xl font-semibold text-forest-900 dark:text-cream-50">Let's personalize your meal.</h1>
            <p className="mt-2 text-forest-500 dark:text-cream-50/60">Question {idx + 1} of {QUESTIONS.length}</p>
          </div>

          {/* progress */}
          <div className="mt-6 h-2 rounded-full bg-forest-100 overflow-hidden">
            <div
              className="h-full bg-forest-500 transition-all duration-500"
              style={{ width: `${((idx + 1) / QUESTIONS.length) * 100}%` }}
            />
          </div>

          {selectedIngredients.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2 justify-center">
              {selectedIngredients.map((n) => (
                <span key={n} className="chip">{n}</span>
              ))}
            </div>
          )}

          <div
            key={idx}
            className={cn(
              'mt-8 card p-6 sm:p-8',
              direction === 'forward' ? 'animate-slide-in' : 'animate-fade-up',
            )}
          >
            <h2 className="font-display text-2xl font-semibold text-forest-800 dark:text-cream-50 text-center">{q.question}</h2>
            <div className="mt-6 grid gap-3">
              {q.options.map((o) => {
                const sel = current === o.value;
                return (
                  <button
                    key={o.value}
                    onClick={() => pick(o.value)}
                    className={cn(
                      'group flex items-center gap-3 rounded-2xl border px-5 py-4 text-left transition-all',
                      sel
                        ? 'border-forest-500 bg-forest-50 dark:bg-white/15 dark:border-amber-400 shadow-soft'
                        : 'border-forest-100 dark:border-white/10 bg-white dark:bg-white/5 hover:border-forest-300 dark:hover:border-white/20 hover:bg-forest-50/40',
                    )}
                  >
                    {o.emoji && <span className="text-2xl">{o.emoji}</span>}
                    <span className={cn('flex-1 font-medium', sel ? 'text-forest-800 dark:text-amber-300' : 'text-forest-700 dark:text-cream-50/80')}>{o.label}</span>
                    <span className={cn(
                      'grid place-items-center w-6 h-6 rounded-full border transition',
                      sel ? 'bg-forest-500 dark:bg-amber-400 border-forest-500 dark:border-amber-400 text-white dark:text-forest-950' : 'border-forest-200 dark:border-white/20 text-transparent group-hover:border-forest-300',
                    )}>
                      <Check className="w-4 h-4" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-7 flex items-center justify-between">
            <button onClick={back} className="btn-ghost">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            {isLast ? (
              <button
                onClick={() => canProceed && navigate('/results')}
                disabled={!canProceed}
                className="btn-primary"
              >
                Find My Perfect Meal <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={() => canProceed && (setDirection('forward'), setIdx((i) => i + 1))}
                disabled={!canProceed}
                className="btn-primary"
              >
                Next <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
