import { useState, useEffect, useMemo } from 'react';
import { Search, ShieldAlert, SlidersHorizontal, ArrowLeft } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useRouter } from '@/router/Router';
import RecipeCard from '@/components/RecipeCard';
import { searchRecipesByFoodName, checkIngredientAllergyConflict } from '@/services/recipeService';
import type { Recipe } from '@/types';

const SUGGESTED_SEARCHES = [
  'Biryani',
  'Pizza',
  'Pasta',
  'Chicken',
  'Paneer',
  'Sushi',
  'Tacos',
  'Scramble',
  'Curry',
  'Salad',
];

export default function FoodSearch() {
  const { preferences, userProfile, isSaved, toggleSaved } = useApp();
  const { navigate } = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCuisine, setSelectedCuisine] = useState<string>('All');
  const [selectedDiet, setSelectedDiet] = useState<string>('All');

  const allSavedAllergies = useMemo(() => {
    return Array.from(new Set([...(preferences.allergies || []), ...(userProfile.allergies || [])])).filter(Boolean);
  }, [preferences.allergies, userProfile.allergies]);

  const allergyConflictWarning = useMemo(() => {
    if (!query.trim() || allSavedAllergies.length === 0) return null;
    return checkIngredientAllergyConflict(query, allSavedAllergies);
  }, [query, allSavedAllergies]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    searchRecipesByFoodName(query, preferences, userProfile).then((res) => {
      if (active) {
        setResults(res);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [query, preferences, userProfile]);

  const filteredResults = useMemo(() => {
    let list = [...results];
    if (selectedCuisine !== 'All') {
      list = list.filter((r) => r.cuisine.toLowerCase() === selectedCuisine.toLowerCase());
    }
    if (selectedDiet !== 'All') {
      if (selectedDiet === 'Vegetarian') {
        list = list.filter((r) => !r.ingredients.some((i) => ['Chicken', 'Beef', 'Pork', 'Fish'].includes(i.name)));
      } else if (selectedDiet === 'High Protein') {
        list = list.filter((r) => (r.nutrition?.protein || 0) >= 20);
      }
    }
    return list;
  }, [results, selectedCuisine, selectedDiet]);

  return (
    <div className="container-max section-pad py-10 sm:py-14">
      {/* HEADER */}
      <div className="animate-fade-up">
        <div className="flex items-center gap-2 mb-2">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1 text-xs text-forest-600 dark:text-cream-50/70 hover:text-forest-800 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </button>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-forest-900 dark:text-cream-50">
          Food Search
        </h1>
        <p className="mt-1.5 text-forest-600 dark:text-cream-50/70">
          Search any dish or food item directly. Real-time safety filters respect your saved kitchen preferences.
        </p>
      </div>

      {/* HARD ALLERGY SAFETY BANNER */}
      {allSavedAllergies.length > 0 && (
        <div className="mt-6 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 flex items-start gap-3 animate-fade-up">
          <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 dark:text-amber-200">
            <span className="font-semibold block text-sm mb-0.5">Strict Hard Allergy Safety Active</span>
            Recipes containing <strong className="underline">{allSavedAllergies.join(', ')}</strong> are strictly excluded from all results.
          </div>
        </div>
      )}

      {/* SEARCH BAR & PILLS */}
      <div className="mt-8 space-y-4 animate-fade-up" style={{ animationDelay: '80ms' }}>
        <div className="relative">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-forest-400 dark:text-cream-50/40" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a food (e.g. Chicken, Biryani, Pasta, Pizza, Paneer, Sushi, Tacos)..."
            className="w-full pl-12 pr-4 py-3.5 rounded-full border border-forest-100 dark:border-white/15 bg-white dark:bg-forest-900 text-forest-900 dark:text-white placeholder:text-forest-300 dark:placeholder:text-cream-50/40 focus:border-forest-500 dark:focus:border-amber-400 focus:outline-none shadow-soft"
            aria-label="Food search input"
          />
        </div>

        {/* Query Specific Allergy Conflict Warning */}
        {allergyConflictWarning && (
          <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/50 flex items-center gap-2.5 text-xs text-rose-800 dark:text-rose-200 font-medium">
            <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>
              Warning: "<strong>{query}</strong>" may contain <strong>{allergyConflictWarning}</strong>, which conflicts with your saved allergy settings. Safe alternatives are shown below.
            </span>
          </div>
        )}

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-xs font-semibold text-forest-500 dark:text-cream-50/60 shrink-0">Popular:</span>
          {SUGGESTED_SEARCHES.map((s) => (
            <button
              key={s}
              onClick={() => setQuery(s)}
              className={`chip shrink-0 text-xs ${
                query.toLowerCase() === s.toLowerCase()
                  ? 'bg-forest-500 text-white border-forest-500 dark:bg-amber-400 dark:text-forest-950'
                  : 'hover:bg-forest-100 dark:hover:bg-white/20'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 animate-fade-up" style={{ animationDelay: '120ms' }}>
        <div className="flex items-center gap-2 text-xs font-semibold text-forest-600 dark:text-cream-50/80">
          <SlidersHorizontal className="w-4 h-4" />
          <span>Showing {filteredResults.length} recipes</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={selectedCuisine}
            onChange={(e) => setSelectedCuisine(e.target.value)}
            className="rounded-full bg-white dark:bg-forest-900 border border-forest-100 dark:border-white/15 px-3 py-1.5 text-xs font-medium text-forest-700 dark:text-cream-50 focus:outline-none"
          >
            <option value="All">Cuisine: All</option>
            <option value="Indian">Indian</option>
            <option value="Italian">Italian</option>
            <option value="Asian">Asian</option>
            <option value="Mexican">Mexican</option>
            <option value="Continental">Continental</option>
          </select>

          <select
            value={selectedDiet}
            onChange={(e) => setSelectedDiet(e.target.value)}
            className="rounded-full bg-white dark:bg-forest-900 border border-forest-100 dark:border-white/15 px-3 py-1.5 text-xs font-medium text-forest-700 dark:text-cream-50 focus:outline-none"
          >
            <option value="All">Diet: All</option>
            <option value="Vegetarian">Vegetarian</option>
            <option value="High Protein">High Protein</option>
          </select>
        </div>
      </div>

      {/* RESULTS GRID */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="text-4xl animate-bounce">🍳</div>
          <p className="mt-3 text-sm text-forest-600 dark:text-cream-50/70">Searching Chef Mate AI recipes...</p>
        </div>
      ) : filteredResults.length > 0 ? (
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResults.map((r, i) => (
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
        <div className="mt-12 card p-12 text-center max-w-lg mx-auto">
          <div className="text-5xl">🥗</div>
          <h3 className="mt-4 font-display text-xl font-semibold text-forest-900 dark:text-cream-50">
            No matching safe recipes found
          </h3>
          <p className="mt-2 text-sm text-forest-600 dark:text-cream-50/70">
            Try searching for another food item or adjusting your filters. Your saved allergy rules are strictly enforced.
          </p>
          <button onClick={() => setQuery('')} className="btn-primary mt-6 text-xs">
            Clear Search
          </button>
        </div>
      )}
    </div>
  );
}
