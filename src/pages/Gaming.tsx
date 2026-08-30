import { useState, useMemo } from 'react';
import { Gamepad2, Award, CheckCircle2, XCircle, RotateCcw, ArrowRight, Sparkles } from 'lucide-react';
import type { QuizQuestion } from '@/types';

const FOOD_QUIZ_POOL: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'Which of the following oil types has the highest smoke point for high-heat searing?',
    options: ['Extra Virgin Olive Oil', 'Avocado Oil', 'Unrefined Butter', 'Sesame Oil'],
    correctIndex: 1,
    explanation: 'Avocado oil has a very high smoke point (approx 270°C / 520°F), making it superior for high-heat searing without burning.',
    category: 'Cooking Technique',
  },
  {
    id: 'q2',
    question: 'Why should roasted meat rest for 5–10 minutes before slicing?',
    options: ['To cool down so it is safe to eat', 'To allow muscle fibers to relax and redistribute juices', 'To harden the outer crust', 'To lower the fat content'],
    correctIndex: 1,
    explanation: 'Resting allows heat-tightened muscle fibers to relax, letting muscle juices redistribute evenly throughout the meat instead of spilling out.',
    category: 'Ingredient Science',
  },
  {
    id: 'q3',
    question: 'What nutrient gives dark leafy greens like spinach and kale their deep green color?',
    options: ['Beta-carotene', 'Chlorophyll', 'Anthocyanin', 'Lycopene'],
    correctIndex: 1,
    explanation: 'Chlorophyll is the green pigment responsible for absorbing light energy during photosynthesis in leafy plants.',
    category: 'Nutrition',
  },
  {
    id: 'q4',
    question: 'Which ingredient causes dough to rise by producing carbon dioxide bubbles during baking?',
    options: ['Cornstarch', 'Yeast / Baking Powder', 'Vanilla extract', 'Table salt'],
    correctIndex: 1,
    explanation: 'Yeast consumes simple sugars and emits carbon dioxide gas bubbles, expanding the gluten matrix into light and fluffy bread.',
    category: 'Culinary Trivia',
  },
  {
    id: 'q5',
    question: 'Which spice is derived from the dried stigma of the Crocus sativus flower and is known as the world’s most expensive spice by weight?',
    options: ['Cardamom', 'Vanilla bean', 'Saffron', 'Star Anise'],
    correctIndex: 2,
    explanation: 'Saffron is harvested by hand from crocus flowers. It requires over 75,000 blossoms to produce just one pound of dried saffron threads.',
    category: 'Culinary Trivia',
  },
  {
    id: 'q6',
    question: 'What is the Maillard reaction in cooking?',
    options: ['The boiling of water at 100°C', 'A chemical reaction between amino acids and reducing sugars that creates browning and complex savory flavor', 'The curdling of milk when vinegar is added', 'The fermentation of sourdough starter'],
    correctIndex: 1,
    explanation: 'The Maillard reaction occurs above 140°C (285°F), producing hundreds of new flavor compounds responsible for the delicious aroma of seared steaks and roasted coffee.',
    category: 'Ingredient Science',
  },
  {
    id: 'q7',
    question: 'Which Vitamin is fat-soluble and abundant in egg yolks and fatty fish?',
    options: ['Vitamin C', 'Vitamin D', 'Vitamin B12', 'Folate'],
    correctIndex: 1,
    explanation: 'Vitamins A, D, E, and K are fat-soluble. Egg yolks and fatty fish like salmon are among the few natural dietary sources of Vitamin D.',
    category: 'Nutrition',
  },
];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function Gaming() {
  const [sessionQuestions, setSessionQuestions] = useState<QuizQuestion[]>(() => shuffleArray(FOOD_QUIZ_POOL));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [completed, setCompleted] = useState(false);

  const currentQ = sessionQuestions[currentIndex];

  const handleSelect = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    if (idx === currentQ.correctIndex) {
      setScore((s) => s + 100 + streak * 20);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < sessionQuestions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setCompleted(true);
    }
  };

  const restartQuiz = () => {
    setSessionQuestions(shuffleArray(FOOD_QUIZ_POOL));
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setStreak(0);
    setCompleted(false);
  };

  return (
    <div className="container-max section-pad py-10 sm:py-14">
      {/* HEADER */}
      <div className="text-center max-w-xl mx-auto animate-fade-up">
        <span className="inline-flex items-center gap-2 rounded-full bg-forest-50 dark:bg-white/10 text-forest-700 dark:text-amber-300 px-4 py-1.5 text-xs font-semibold border border-forest-100 dark:border-white/15">
          <Gamepad2 className="w-4 h-4" /> Culinary Gaming Corner
        </span>
        <h1 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-forest-900 dark:text-cream-50">
          Chef Mate Food Quiz
        </h1>
        <p className="mt-2 text-sm text-forest-600 dark:text-cream-50/70">
          Test your culinary knowledge! Questions are randomly shuffled each session and guaranteed never to repeat in a game.
        </p>
      </div>

      {/* QUIZ CONTAINER */}
      <div className="mt-8 max-w-2xl mx-auto">
        {!completed ? (
          <div className="card p-6 sm:p-8 animate-fade-up">
            {/* PROGRESS & SCORE HEADER */}
            <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-forest-100 dark:border-white/10 text-xs font-semibold">
              <span className="text-forest-600 dark:text-cream-50/70">
                Question {currentIndex + 1} of {sessionQuestions.length}
              </span>
              <div className="flex items-center gap-3">
                <span className="text-amber-600 dark:text-amber-400">🔥 Streak: {streak}</span>
                <span className="px-3 py-1 rounded-full bg-forest-50 dark:bg-white/10 text-forest-800 dark:text-cream-50">
                  Score: {score} pts
                </span>
              </div>
            </div>

            {/* CATEGORY TAG */}
            <span className="inline-block px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[11px] font-semibold mb-3">
              {currentQ.category}
            </span>

            {/* QUESTION TITLE */}
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-forest-900 dark:text-cream-50 leading-snug">
              {currentQ.question}
            </h2>

            {/* OPTIONS */}
            <div className="mt-6 space-y-3">
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQ.correctIndex;
                let btnStyle = 'bg-white dark:bg-forest-800/80 border-forest-100 dark:border-white/10 text-forest-800 dark:text-cream-50 hover:border-forest-300';

                if (selectedOption !== null) {
                  if (isCorrect) {
                    btnStyle = 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-900 dark:text-rose-200 font-semibold';
                  }
                }

                return (
                  <button
                    key={opt}
                    onClick={() => handleSelect(idx)}
                    disabled={selectedOption !== null}
                    className={`w-full text-left p-4 rounded-2xl border text-sm transition-all duration-200 flex items-center justify-between ${btnStyle}`}
                  >
                    <span>{opt}</span>
                    {selectedOption !== null && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                    {selectedOption !== null && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-500 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* EXPLANATION */}
            {selectedOption !== null && (
              <div className="mt-6 p-4 rounded-2xl bg-forest-50 dark:bg-white/10 border border-forest-100 dark:border-white/10 text-xs text-forest-700 dark:text-cream-50/90 animate-fade-in space-y-3">
                <div className="flex items-center gap-1.5 font-semibold text-forest-800 dark:text-amber-300">
                  <Sparkles className="w-4 h-4 text-amber-500" /> Chef Explanation:
                </div>
                <p>{currentQ.explanation}</p>
                <div className="pt-2 flex justify-end">
                  <button onClick={handleNext} className="btn-primary py-2 px-5 text-xs">
                    {currentIndex + 1 < sessionQuestions.length ? (
                      <>
                        Next Question <ArrowRight className="w-4 h-4" />
                      </>
                    ) : (
                      'See Final Score'
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* QUIZ COMPLETE CARD */
          <div className="card p-8 sm:p-12 text-center animate-pop">
            <Award className="w-16 h-16 mx-auto text-amber-400 animate-bounce" />
            <h2 className="mt-4 font-display text-3xl font-semibold text-forest-900 dark:text-cream-50">
              Quiz Completed!
            </h2>
            <p className="mt-2 text-forest-600 dark:text-cream-50/70 text-sm">
              Great job expanding your culinary knowledge.
            </p>

            <div className="mt-6 inline-block p-6 rounded-3xl bg-forest-50 dark:bg-white/10 border border-forest-100 dark:border-white/10">
              <span className="text-xs uppercase font-semibold text-forest-500 dark:text-cream-50/60 block">Final Score</span>
              <strong className="text-4xl font-bold text-forest-900 dark:text-amber-400">{score} Points</strong>
            </div>

            <div className="mt-8 flex justify-center gap-3">
              <button onClick={restartQuiz} className="btn-primary text-sm px-6 py-3">
                <RotateCcw className="w-4 h-4" /> Play Again (New Shuffle)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
