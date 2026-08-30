import { useState } from 'react';
import { Plus, X, Search } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useRouter } from '@/router/Router';
import { COMMON_INGREDIENTS, INGREDIENT_CATEGORIES } from '@/data/mockData';
import { cn } from '@/utils/format';

interface Props {
  ctaLabel?: string;
  ctaTo?: string;
  showCategories?: boolean;
  helper?: string;
}

export default function IngredientInput({
  ctaLabel = 'Find My Meal',
  ctaTo = '/preferences',
  showCategories = false,
  helper = "You don't need a perfect list. We'll work with what you have.",
}: Props) {
  const { selectedIngredients, addIngredient, removeIngredient } = useApp();
  const { navigate } = useRouter();
  const [input, setInput] = useState('');
  const [activeCat, setActiveCat] = useState<string>('All');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = input.trim();
    if (!v) return;
    addIngredient(v);
    setInput('');
  };

  const goNext = () => {
    if (selectedIngredients.length === 0) return;
    navigate(ctaTo);
  };

  const filtered = activeCat === 'All'
    ? COMMON_INGREDIENTS
    : COMMON_INGREDIENTS.filter((i) => i.category === activeCat);

  const isSelected = (name: string) =>
    selectedIngredients.some((s) => s.toLowerCase() === name.toLowerCase());

  return (
    <div>
      <form onSubmit={submit} className="relative">
        <div className="relative flex items-center gap-2 bg-white rounded-2xl border border-forest-100 shadow-soft focus-within:border-forest-300 transition">
          <Search className="absolute left-4 w-5 h-5 text-forest-300" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type an ingredient..."
            className="w-full bg-transparent pl-12 pr-4 py-3.5 text-forest-900 placeholder:text-forest-300 focus:outline-none"
            aria-label="Type an ingredient"
          />
          <button
            type="submit"
            className="mr-2 grid place-items-center w-10 h-10 rounded-xl bg-forest-500 text-white hover:bg-forest-600 transition"
            aria-label="Add ingredient"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </form>

      {selectedIngredients.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2 animate-fade-in">
          {selectedIngredients.map((name) => {
            const known = COMMON_INGREDIENTS.find((c) => c.name.toLowerCase() === name.toLowerCase());
            return (
              <span key={name} className="inline-flex items-center gap-1.5 rounded-full pl-3 pr-1.5 py-1.5 text-sm font-medium bg-forest-500 text-white shadow-soft animate-pop">
                {known?.emoji ?? '🍽️'} {name}
                <button
                  onClick={() => removeIngredient(name)}
                  className="grid place-items-center w-5 h-5 rounded-full bg-white/25 hover:bg-white/40 transition"
                  aria-label={`Remove ${name}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}

      {showCategories && (
        <>
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              onClick={() => setActiveCat('All')}
              className={cn('px-3 py-1.5 rounded-full text-xs font-medium transition', activeCat === 'All' ? 'bg-forest-500 text-white' : 'bg-white border border-forest-100 text-forest-600 hover:border-forest-300')}
            >
              All
            </button>
            {INGREDIENT_CATEGORIES.map((c) => (
              <button
                key={c.name}
                onClick={() => setActiveCat(c.name)}
                className={cn('px-3 py-1.5 rounded-full text-xs font-medium transition', activeCat === c.name ? 'bg-forest-500 text-white' : 'bg-white border border-forest-100 text-forest-600 hover:border-forest-300')}
              >
                {c.emoji} {c.name}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {filtered.map((ing) => {
              const sel = isSelected(ing.name);
              return (
                <button
                  key={ing.name}
                  onClick={() => (sel ? removeIngredient(ing.name) : addIngredient(ing.name))}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium border transition',
                    sel
                      ? 'bg-forest-500 text-white border-forest-500 shadow-soft'
                      : 'bg-white text-forest-700 border-forest-100 hover:border-forest-300',
                  )}
                >
                  {ing.emoji} {ing.name}
                  {sel ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                </button>
              );
            })}
          </div>
        </>
      )}

      <div className="mt-5 flex items-center justify-between gap-4 flex-wrap">
        <p className="text-sm text-forest-500">{helper}</p>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-forest-600">
            {selectedIngredients.length} ingredient{selectedIngredients.length !== 1 ? 's' : ''} selected
          </span>
          <button
            onClick={goNext}
            disabled={selectedIngredients.length === 0}
            className="btn-primary"
          >
            {ctaLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
