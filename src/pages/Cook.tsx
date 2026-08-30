import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Mic, PartyPopper, Send, Star, ChefHat } from 'lucide-react';
import { useRouter } from '@/router/Router';
import { useApp } from '@/context/AppContext';
import { RECIPES } from '@/data/mockData';
import { chefNova } from '@/services/agents';
import { lookupMealDetails, convertTheMealDBToRecipe } from '@/services/recipeService';
import type { Recipe, ChatMessage } from '@/types';
import { cn } from '@/utils/format';

const SUGGESTED = [
  'How hot should the pan be?',
  'What can I substitute?',
  'Can I skip this ingredient?',
  'How do I know when it is done?',
];

export default function Cook({ id }: { id: string }) {
  const { navigate } = useRouter();
  const { currentCookStep, setCurrentCookStep, toggleSaved, isSaved, recipes, savedRecipes, selectedIngredients } = useApp();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState('');
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [thinking, setThinking] = useState(false);
  const chatEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 1. Look in discovered recipes, saved recipes, and local mock database
    const found =
      recipes.find((r) => r.id === id) ||
      savedRecipes.find((r) => r.id === id) ||
      RECIPES.find((r) => r.id === id);

    if (found) {
      setRecipe(found);
      setLoading(false);
      return;
    }

    // 2. Fetch MealDB recipe details if mealdb_ ID
    if (id.startsWith('mealdb_')) {
      const mealId = id.replace('mealdb_', '');
      lookupMealDetails(mealId).then((meal) => {
        if (meal) {
          const converted = convertTheMealDBToRecipe(meal, selectedIngredients);
          setRecipe(converted);
        }
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [id, recipes, savedRecipes, selectedIngredients]);

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat, thinking]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] grid place-items-center bg-forest-900 text-white px-4">
        <div className="text-center">
          <div className="text-4xl animate-bounce">👨‍🍳</div>
          <p className="mt-3 text-sm text-cream-50/70 font-semibold">Loading Cooking Assistant...</p>
        </div>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="min-h-[calc(100vh-4rem)] grid place-items-center bg-forest-900 text-white px-4">
        <div className="text-center max-w-md">
          <h1 className="font-display text-2xl font-semibold text-white">Recipe not found</h1>
          <p className="text-xs text-cream-50/70 mt-2">We couldn't load the cooking steps for this dish.</p>
          <button onClick={() => navigate('/results')} className="btn-primary mt-6 text-xs">Back to results</button>
        </div>
      </div>
    );
  }

  const total = recipe.steps.length;
  const stepIdx = Math.min(currentCookStep, total - 1);
  const step = recipe.steps[stepIdx];
  const isLast = stepIdx === total - 1;
  const finished = stepIdx >= total;
  const progress = ((stepIdx + (finished ? 1 : 0)) / total) * 100;

  const ask = async (q: string) => {
    if (!q.trim() || thinking) return;
    const promptText = q.trim();
    setQuestion('');
    
    // Add user message to conversation history
    const userMsg: ChatMessage = { sender: 'user', text: promptText };
    setChat((c) => [...c, userMsg]);
    setThinking(true);

    const stepContext = step ? `${step.title}: ${step.instruction}` : undefined;
    const res = await chefNova(promptText, stepContext);
    
    // Add assistant response to conversation history
    const assistantMsg: ChatMessage = { sender: 'assistant', text: res.answer };
    setChat((c) => [...c, assistantMsg]);
    setThinking(false);
  };

  const next = () => {
    if (isLast) {
      setCurrentCookStep(total);
      return;
    }
    setCurrentCookStep(stepIdx + 1);
  };
  const prev = () => stepIdx > 0 && setCurrentCookStep(stepIdx - 1);

  if (finished) {
    return (
      <div className="min-h-[calc(100vh-4rem)] grid place-items-center bg-gradient-to-b from-cream-50 to-amber-50/50 px-4">
        <div className="card p-8 sm:p-12 text-center max-w-md animate-pop">
          <div className="text-6xl">🎉</div>
          <h1 className="mt-4 font-display text-3xl font-semibold text-forest-900">You did it!</h1>
          <p className="mt-2 text-forest-600">Your <strong>{recipe.name}</strong> is ready. Enjoy every bite.</p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button className="btn-secondary">
              <Star className="w-4 h-4" /> Rate this recipe
            </button>
            <button onClick={() => navigate('/discover')} className="btn-primary">
              Cook Something Else
            </button>
            <button
              onClick={() => toggleSaved(recipe)}
              className={cn('btn-ghost', isSaved(recipe.id) && 'text-amber-600')}
            >
              {isSaved(recipe.id) ? 'Saved to My Recipes' : 'Save to My Recipes'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-forest-900 text-white">
      {/* top bar */}
      <div className="px-4 sm:px-6 py-4 flex items-center justify-between border-b border-white/10">
        <button onClick={() => navigate(`/recipe/${recipe.id}`)} className="inline-flex items-center gap-1.5 text-sm text-cream-50/70 hover:text-white transition">
          <ArrowLeft className="w-4 h-4" /> Exit
        </button>
        <div className="text-center">
          <p className="text-xs text-cream-50/60">Cooking Mode</p>
          <p className="font-display font-semibold">{recipe.name}</p>
        </div>
        <span className="text-sm text-cream-50/70">Step {stepIdx + 1} of {total}</span>
      </div>

      {/* progress */}
      <div className="h-1.5 bg-white/10">
        <div className="h-full bg-amber-400 transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <div key={stepIdx} className="animate-fade-up text-center">
          <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-xs font-medium text-cream-50/80">
            Estimated time: {step.estimatedMinutes} minutes
          </span>
          <h2 className="mt-6 font-display text-3xl sm:text-4xl font-semibold leading-tight">{step.title}</h2>
          <p className="mt-4 text-lg text-cream-50/80 max-w-lg mx-auto">{step.instruction}</p>
        </div>

        <div className="mt-10 flex items-center justify-between gap-3">
          <button
            onClick={prev}
            disabled={stepIdx === 0}
            className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium bg-white/10 hover:bg-white/20 transition disabled:opacity-30"
          >
            <ArrowLeft className="w-4 h-4" /> Previous
          </button>
          <button onClick={next} className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold bg-amber-400 text-forest-900 hover:bg-amber-300 transition">
            {isLast ? <>Finish <PartyPopper className="w-4 h-4" /></> : <>Done — Next Step <Check className="w-4 h-4" /></>}
          </button>
        </div>

        {/* Chef Nova */}
        <div className="mt-12 rounded-3xl bg-white/5 border border-white/10 p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="grid place-items-center w-9 h-9 rounded-2xl bg-amber-400 text-forest-900"><ChefHat className="w-5 h-5" /></span>
            <div>
              <p className="font-display font-semibold">Chef Nova</p>
              <p className="text-xs text-cream-50/60">Need help? Ask anything about this step.</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-3">
            {SUGGESTED.map((s) => (
              <button
                key={s}
                onClick={() => ask(s)}
                className="rounded-full bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs text-cream-50/80 transition"
              >
                {s}
              </button>
            ))}
          </div>

          {chat.length > 0 && (
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1 mb-3">
              {chat.map((c, i) => (
                <div key={i} className="animate-fade-in space-y-1">
                  <p className="text-[11px] font-semibold text-cream-50/60 pl-1">
                    {c.sender === 'user' ? 'You' : 'Chef Nova'}
                  </p>
                  <div
                    className={cn(
                      'rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
                      c.sender === 'user'
                        ? 'bg-white/10 text-white rounded-tl-sm'
                        : 'bg-amber-400/15 border border-amber-400/20 text-cream-50 rounded-tl-sm',
                    )}
                  >
                    {c.text}
                  </div>
                </div>
              ))}
              {thinking && (
                <p className="text-xs text-amber-300/80 pl-1 animate-pulse">Chef Nova is thinking...</p>
              )}
            </div>
          )}

          <form
            onSubmit={(e) => { e.preventDefault(); ask(question); }}
            className="flex items-center gap-2"
          >
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask Chef Nova..."
              className="flex-1 rounded-full bg-white/10 border border-white/10 px-4 py-2.5 text-sm text-white placeholder:text-cream-50/40 focus:outline-none focus:border-amber-400/40"
              aria-label="Ask Chef Nova"
            />
            <button type="button" className="grid place-items-center w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 transition" aria-label="Voice input (coming soon)">
              <Mic className="w-4 h-4" />
            </button>
            <button type="submit" className="grid place-items-center w-10 h-10 rounded-full bg-amber-400 text-forest-900 hover:bg-amber-300 transition" aria-label="Send">
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
      <div ref={chatEnd} />
    </div>
  );
}
