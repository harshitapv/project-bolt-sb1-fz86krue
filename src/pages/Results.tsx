import { useEffect, useMemo, useState } from 'react';
import { Edit3, SlidersHorizontal, ShoppingBag, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useRouter } from '@/router/Router';
import RecipeCard from '@/components/RecipeCard';
import { ANALYSIS_STEPS } from '@/data/mockData';
import {
  ingredientAgent,
  preferenceAgent,
  recipeAgent,
  validationAgent,
  personalizationAgent,
  wasteReductionAgent,
} from '@/services/agents';
import type { Recipe } from '@/types';
import { cn } from '@/utils/format';

type SortKey = 'Best Match' | 'Fastest' | 'Lowest Cost';

const FILTERS = [
  { key: 'time', label: 'Time', options: ['Any', '≤ 15 min', '≤ 20 min', '≤ 30 min'] },
  { key: 'diet', label: 'Diet', options: ['Any', 'Vegetarian', 'Vegan', 'High Protein'] },
  { key: 'cuisine', label: 'Cuisine', options: ['Any', 'Asian', 'Indian', 'Continental'] },
  { key: 'budget', label: 'Budget', options: ['Any', '≤ ₹40', '≤ ₹60'] },
  { key: 'difficulty', label: 'Difficulty', options: ['Any', 'Easy', 'Medium'] },
];

export default function Results() {
  const { selectedIngredients, preferences, setRecipes, recipes, toggleSaved, isSaved, pantry } = useApp();
  const { navigate } = useRouter();
  const [loading, setLoading] = useState(true);
  const [stepIdx, setStepIdx] = useState(0);
  const [sort, setSort] = useState<SortKey>('Best Match');
  const [filters, setFilters] = useState<Record<string, string>>(
    Object.fromEntries(FILTERS.map((f) => [f.key, 'Any'])),
  );
  const [looseShopping, setLooseShopping] = useState(false);

  useEffect(() => {
    if (selectedIngredients.length === 0) {
      navigate('/discover');
      return;
    }
    let cancelled = false;
    setLoading(true);
    setStepIdx(0);
    (async () => {
      const ing = await ingredientAgent(selectedIngredients);
      void ing;
      const pref = await preferenceAgent(preferences);
      void pref;
      const candidates = (await recipeAgent(selectedIngredients)).candidates;
      const valid = (await validationAgent(candidates, preferences)).feasible;
      const ranked = (await personalizationAgent(valid, preferences)).ranked;
      const finalRecipes = await wasteReductionAgent(ranked, pantry);
      if (!cancelled) {
        setRecipes(finalRecipes);
        ANALYSIS_STEPS.forEach((_, i) => setTimeout(() => !cancelled && setStepIdx(i + 1), 500 * (i + 1)));
        setTimeout(() => !cancelled && setLoading(false), 500 * ANALYSIS_STEPS.length + 200);
      }
    })();
    return () => { cancelled = true; };
  }, [selectedIngredients, preferences, pantry, setRecipes, navigate]);

  const visible = useMemo(() => {
    let list = [...recipes];
    if (looseShopping) {
      list = list.map((r) => ({
        ...r,
        matchScore: Math.min(99, r.matchScore + 4),
        whyThisMatches: r.whyThisMatches.includes('Allowing 1–2 extra ingredients')
          ? r.whyThisMatches
          : [...r.whyThisMatches, 'Allowing 1–2 extra ingredients'],
      }));
    }
    if (filters.time !== 'Any') {
      const max = parseInt(filters.time.replace(/\D/g, ''), 10);
      list = list.filter((r) => r.timeMinutes <= max);
    }
    if (filters.diet !== 'Any') {
      if (filters.diet === 'Vegetarian') list = list.filter((r) => !r.ingredients.some((i) => i.name === 'Chicken'));
      if (filters.diet === 'Vegan') list = list.filter((r) => !r.ingredients.some((i) => ['Eggs', 'Cheese', 'Milk', 'Butter', 'Chicken'].includes(i.name)));
      if (filters.diet === 'High Protein') list = list.filter((r) => r.ingredients.some((i) => ['Eggs', 'Chicken', 'Cheese'].includes(i.name)));
    }
    if (filters.cuisine !== 'Any') list = list.filter((r) => r.cuisine === filters.cuisine);
    if (filters.budget !== 'Any') {
      const max = parseInt(filters.budget.replace(/\D/g, ''), 10);
      list = list.filter((r) => r.costEstimate <= max);
    }
    if (filters.difficulty !== 'Any') list = list.filter((r) => r.difficulty === filters.difficulty);

    if (sort === 'Fastest') list.sort((a, b) => a.timeMinutes - b.timeMinutes);
    else if (sort === 'Lowest Cost') list.sort((a, b) => a.costEstimate - b.costEstimate);
    else list.sort((a, b) => b.matchScore - a.matchScore);
    return list;
  }, [recipes, filters, sort, looseShopping]);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] grid place-items-center bg-cream-50 dark:bg-forest-950">
        <div className="text-center max-w-md px-6">
          <div className="relative mx-auto w-20 h-20">
            <span className="absolute inset-0 rounded-full bg-forest-200 animate-pulse-ring" />
            <span className="absolute inset-0 rounded-full bg-forest-300 animate-pulse-ring" style={{ animationDelay: '0.4s' }} />
            <span className="relative grid place-items-center w-20 h-20 rounded-full bg-forest-500 text-white text-3xl shadow-lift">🍳</span>
          </div>
          <h2 className="mt-6 font-display text-2xl font-semibold text-forest-800 dark:text-cream-50">Chef Mate AI is thinking</h2>
          <div className="mt-5 space-y-2.5">
            {ANALYSIS_STEPS.map((s, i) => (
              <div
                key={s}
                className={cn(
                  'flex items-center gap-2 text-sm transition-all duration-300',
                  i <= stepIdx ? 'opacity-100 text-forest-700 dark:text-cream-50/90' : 'opacity-30 text-forest-400 dark:text-cream-50/30',
                )}
              >
                <span className={cn('w-2 h-2 rounded-full', i < stepIdx ? 'bg-forest-500' : i === stepIdx ? 'bg-amber-400 animate-pulse' : 'bg-forest-200')} />
                {s}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-max section-pad py-10 sm:py-14">
      <div className="animate-fade-up">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-forest-900 dark:text-cream-50">Here's what you can make.</h1>
        <p className="mt-2 text-forest-600 dark:text-cream-50/70">Recipes matched to your ingredients, filtered by your hard allergy profile.</p>
      </div>

      {/* Summary */}
      <div className="mt-6 grid sm:grid-cols-2 gap-4 animate-fade-up" style={{ animationDelay: '80ms' }}>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-forest-400 mb-2">Your ingredients</p>
          <div className="flex flex-wrap gap-2">
            {selectedIngredients.map((n) => (
              <span key={n} className="chip">🥘 {n}</span>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-forest-400 mb-2">Your preferences</p>
          <div className="flex flex-wrap gap-2">
            {Object.values(preferences).filter(Boolean).map((v) => (
              <span key={v as string} className="chip">{v as string}</span>
            ))}
            <button onClick={() => navigate('/preferences')} className="chip bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-100 transition">
              <Edit3 className="w-3.5 h-3.5" /> Edit Preferences
            </button>
          </div>
        </div>
      </div>

      {/* Filters + sort */}
      <div className="mt-8 flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
        <div className="flex items-center gap-2 text-sm text-forest-600">
          <SlidersHorizontal className="w-4 h-4" /> Filters
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <select
              key={f.key}
              value={filters[f.key]}
              onChange={(e) => setFilters((prev) => ({ ...prev, [f.key]: e.target.value }))}
              className="rounded-full bg-white border border-forest-100 px-3 py-1.5 text-xs font-medium text-forest-700 focus:border-forest-400"
              aria-label={f.label}
            >
              {f.options.map((o) => (
                <option key={o} value={o}>{f.label}: {o}</option>
              ))}
            </select>
          ))}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-full bg-forest-500 text-white px-3 py-1.5 text-xs font-semibold focus:outline-none"
            aria-label="Sort by"
          >
            {(['Best Match', 'Fastest', 'Lowest Cost'] as SortKey[]).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Results */}
      {visible.length > 0 ? (
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((r: Recipe, i) => (
            <RecipeCard
              key={r.id}
              recipe={r}
              index={i}
              saved={isSaved(r.id)}
              onSave={() => toggleSaved(r)}
            />
          ))}
        </div>
      ) : (
        <div className="mt-10 card p-10 text-center">
          <div className="text-5xl">🔍</div>
          <h3 className="mt-4 font-display text-xl font-semibold text-forest-800">We couldn't find a perfect match.</h3>
          <p className="text-forest-500 mt-2 max-w-md mx-auto">
            Try allowing an extra ingredient or two — we'll find recipes that need only minimal shopping.
          </p>
          {!looseShopping && (
            <button
              onClick={() => setLooseShopping(true)}
              className="btn-primary mt-5"
            >
              <ShoppingBag className="w-4 h-4" /> Find recipes with minimal shopping
            </button>
          )}
          {looseShopping && (
            <p className="text-sm text-forest-500 mt-4">Still no matches with relaxed shopping. Try removing a filter.</p>
          )}
        </div>
      )}

      {/* AI note */}
      <div className="mt-10 rounded-2xl bg-forest-50/70 border border-forest-100 p-5 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-forest-500 mt-0.5 shrink-0" />
        <p className="text-sm text-forest-600">
          Recipes were ranked by ChefMate's 6 AI agents — ingredient understanding, preference matching, feasibility validation, personalization and waste reduction. Swap in a real model anytime.
        </p>
      </div>
    </div>
  );
}
