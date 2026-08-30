import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Clock,
  ChefHat as ChefIcon,
  Wallet,
  Users,
  Check,
  Flame,
  ChefHat,
  Bookmark,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';
import { useRouter } from '@/router/Router';
import { useApp } from '@/context/AppContext';
import { RECIPES } from '@/data/mockData';
import { lookupMealDetails, convertTheMealDBToRecipe, checkIngredientAllergyConflict } from '@/services/recipeService';
import { MatchBadge } from '@/components/RecipeCard';
import type { Recipe } from '@/types';

export default function RecipeDetail({ id }: { id: string }) {
  const { navigate } = useRouter();
  const {
    isSaved,
    toggleSaved,
    setCurrentCookStep,
    selectedIngredients,
    recipes,
    savedRecipes,
    preferences,
    addLoggedMeal,
    userProfile,
  } = useApp();

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggedMeal, setLoggedMeal] = useState(false);

  useEffect(() => {
    // 1. Check in discovered recipes
    const found = recipes.find((r) => r.id === id) || savedRecipes.find((r) => r.id === id) || RECIPES.find((r) => r.id === id);
    if (found) {
      setRecipe(found);
      setLoading(false);
      return;
    }

    // 2. If it's a MealDB ID like mealdb_52772, fetch details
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

  if (loading) {
    return (
      <div className="container-max section-pad py-24 text-center">
        <div className="text-4xl animate-bounce">🍳</div>
        <p className="text-forest-600 mt-4 font-semibold">Loading recipe details...</p>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="container-max section-pad py-20 text-center">
        <div className="text-5xl">🍽️</div>
        <h1 className="mt-4 font-display text-2xl font-semibold text-forest-800">Recipe not found</h1>
        <p className="text-forest-500 mt-2">We couldn't find that recipe.</p>
        <button onClick={() => navigate('/results')} className="btn-primary mt-6">
          Back to results
        </button>
      </div>
    );
  }

  const saved = isSaved(recipe.id);
  const lower = selectedIngredients.map((s) => s.toLowerCase());
  const ingredients = recipe.ingredients.map((ri) => ({
    ...ri,
    have: ri.have || lower.includes(ri.name.toLowerCase()),
  }));
  const youHave = ingredients.filter((i) => i.have && !i.optional);
  const optional = ingredients.filter((i) => i.optional);
  const missing = ingredients.filter((i) => !i.have && !i.optional);

  const startCooking = () => {
    setCurrentCookStep(0);
    navigate(`/cook/${recipe.id}`);
  };

  const handleLogMeal = () => {
    addLoggedMeal({
      name: recipe.name,
      emoji: recipe.emoji || '🍽️',
      mealCategory: (recipe.mealType?.toLowerCase() as any) || 'dinner',
      servings: 1,
      calories: recipe.nutrition?.calories || 420,
      protein: recipe.nutrition?.protein || 24,
      carbs: recipe.nutrition?.carbs || 45,
      fat: recipe.nutrition?.fat || 14,
      sourceType: 'recipe',
      recipeId: recipe.id,
    });
    setLoggedMeal(true);
    setTimeout(() => setLoggedMeal(false), 3000);
  };

  return (
    <div>
      {/* HERO IMAGE BANNER */}
      <div className="relative h-64 sm:h-80 lg:h-96 overflow-hidden bg-forest-900">
        <img src={recipe.image} alt={recipe.name} className="w-full h-full object-cover opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950/80 via-forest-900/30 to-transparent" />
        <div className="absolute top-4 left-4">
          <button
            onClick={() => navigate('/results')}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur px-4 py-2 text-sm font-medium text-forest-700 shadow-soft hover:bg-white transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Results
          </button>
        </div>
        <div className="absolute bottom-5 left-0 right-0 section-pad">
          <div className="container-max">
            <div className="flex items-end justify-between gap-4 flex-wrap">
              <div className="text-white">
                <div className="mb-2">
                  <MatchBadge score={recipe.matchScore} />
                </div>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold drop-shadow">
                  {recipe.emoji} {recipe.name}
                </h1>
                <p className="mt-1.5 text-cream-50/90 max-w-xl text-sm sm:text-base">{recipe.shortDescription}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleSaved(recipe)}
                  className={`p-3 rounded-full backdrop-blur transition shadow-soft ${
                    saved ? 'bg-amber-400 text-forest-950' : 'bg-white/90 text-forest-700 hover:bg-white'
                  }`}
                  title={saved ? 'Remove from saved' : 'Save recipe'}
                >
                  <Bookmark className="w-5 h-5 fill-current" />
                </button>
                <button onClick={startCooking} className="btn-primary">
                  <ChefHat className="w-5 h-5" /> Start Cooking
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-max section-pad py-8 grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-8">
          {/* METADATA CARDS */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-fade-up">
            {[
              { icon: Clock, label: 'Time', value: `${recipe.timeMinutes} min` },
              { icon: ChefIcon, label: 'Difficulty', value: recipe.difficulty },
              { icon: Wallet, label: 'Est. Cost', value: `₹${recipe.costEstimate}` },
              { icon: Users, label: 'Servings', value: recipe.servings },
            ].map((m) => (
              <div key={m.label} className="card p-4 text-center">
                <m.icon className="w-5 h-5 mx-auto text-forest-500" />
                <p className="text-xs text-forest-400 mt-1.5 font-medium">{m.label}</p>
                <p className="font-semibold text-forest-800">{m.value}</p>
              </div>
            ))}
          </div>

          {/* HARD ALLERGY SAFETY CHECK */}
          {(() => {
            const allSavedAllergies = Array.from(new Set([...(userProfile.allergies || []), ...(preferences.allergies || [])]));
            const conflicts = recipe.ingredients
              .map((i) => checkIngredientAllergyConflict(i.name, allSavedAllergies))
              .filter(Boolean);
            if (conflicts.length === 0) return null;
            return (
              <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/50 flex items-start gap-3 animate-fade-up">
                <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <div className="text-xs text-rose-900 dark:text-rose-200">
                  <strong className="block text-sm font-semibold mb-0.5">Allergy Warning!</strong>
                  This recipe contains ingredients that conflict with your saved allergy profile: <u>{Array.from(new Set(conflicts)).join(', ')}</u>. Exercise caution before consuming.
                </div>
              </div>
            );
          })()}

          {/* WHY PICKED */}
          <section className="card p-6 animate-fade-up" style={{ animationDelay: '60ms' }}>
            <h2 className="font-display text-xl font-semibold text-forest-800 dark:text-cream-50 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-forest-500 dark:text-amber-400" />
              <span>Why Chef Mate AI Recommended This</span>
            </h2>
            <ul className="mt-4 space-y-2">
              {recipe.whyThisMatches.map((w) => (
                <li key={w} className="flex items-start gap-2 text-sm text-forest-700 dark:text-cream-50/90">
                  <Check className="w-4 h-4 text-forest-500 dark:text-amber-400 mt-0.5 shrink-0" /> {w}
                </li>
              ))}
            </ul>
          </section>

          {/* INGREDIENTS SECTION (HAVE VS MISSING VS OPTIONAL) */}
          <section className="card p-6 animate-fade-up space-y-6" style={{ animationDelay: '120ms' }}>
            <h2 className="font-display text-xl font-semibold text-forest-800">Ingredients Breakdown</h2>

            {/* YOU HAVE */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-forest-600 mb-2 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-forest-500" /> You already have ({youHave.length})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {youHave.map((i) => (
                  <div
                    key={i.name}
                    className="p-2.5 rounded-xl bg-forest-50/70 border border-forest-100 flex items-center justify-between text-xs text-forest-800"
                  >
                    <span className="font-medium">
                      {i.emoji} {i.name}
                    </span>
                    {i.amount && <span className="text-forest-500">{i.amount}</span>}
                  </div>
                ))}
              </div>
            </div>

            {/* MISSING / YOU MAY NEED */}
            {missing.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 mb-2">
                  ○ You may need ({missing.length})
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {missing.map((i) => (
                    <div
                      key={i.name}
                      className="p-2.5 rounded-xl bg-amber-50/60 border border-amber-200 flex items-center justify-between text-xs text-amber-900"
                    >
                      <span className="font-medium">
                        {i.emoji} {i.name}
                      </span>
                      {i.amount && <span className="text-amber-700">{i.amount}</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* OPTIONAL */}
            {optional.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-forest-400 mb-2">
                  Optional additions ({optional.length})
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {optional.map((i) => (
                    <div
                      key={i.name}
                      className="p-2.5 rounded-xl bg-cream-100 border border-forest-100 flex items-center justify-between text-xs text-forest-600"
                    >
                      <span className="font-medium">
                        {i.emoji} {i.name}
                      </span>
                      {i.amount && <span className="text-forest-400">{i.amount}</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* SUBSTITUTIONS */}
          {recipe.substitutions && recipe.substitutions.length > 0 && (
            <section className="card p-6 animate-fade-up" style={{ animationDelay: '180ms' }}>
              <h2 className="font-display text-xl font-semibold text-forest-800">Smart Substitutions</h2>
              <div className="mt-4 space-y-2.5">
                {recipe.substitutions.map((sub, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-cream-100/70 border border-forest-100 text-xs">
                    <p className="font-semibold text-forest-800">
                      Swap <span className="text-clay-500">{sub.from}</span> → <span className="text-forest-600">{sub.to}</span>
                    </p>
                    {sub.reason && <p className="text-forest-500 mt-0.5">{sub.reason}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* INSTRUCTIONS */}
          <section className="card p-6 animate-fade-up" style={{ animationDelay: '240ms' }}>
            <h2 className="font-display text-xl font-semibold text-forest-800">Instructions</h2>
            <div className="mt-4 space-y-4">
              {recipe.steps.map((s) => (
                <div key={s.stepNumber} className="flex items-start gap-4">
                  <span className="w-8 h-8 rounded-full bg-forest-500 text-white font-bold text-xs grid place-items-center shrink-0">
                    {s.stepNumber}
                  </span>
                  <div>
                    <h4 className="font-semibold text-forest-900 text-sm">{s.title}</h4>
                    <p className="text-xs sm:text-sm text-forest-600 mt-1 leading-relaxed">{s.instruction}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT SIDEBAR: NUTRITION & ACTIONS */}
        <div className="space-y-6">
          {/* NUTRITION CARD */}
          <div className="card p-6 space-y-4 animate-fade-up">
            <h3 className="font-display text-lg font-semibold text-forest-900">Estimated Nutrition</h3>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="p-3 rounded-2xl bg-forest-50 border border-forest-100">
                <span className="text-[10px] uppercase font-semibold text-forest-500 block">Calories</span>
                <strong className="text-base font-bold text-forest-800">{recipe.nutrition?.calories || 420} kcal</strong>
              </div>
              <div className="p-3 rounded-2xl bg-forest-50 border border-forest-100">
                <span className="text-[10px] uppercase font-semibold text-forest-500 block">Protein</span>
                <strong className="text-base font-bold text-forest-700">{recipe.nutrition?.protein || 24}g</strong>
              </div>
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-100">
                <span className="text-[10px] uppercase font-semibold text-amber-600 block">Carbs</span>
                <strong className="text-base font-bold text-amber-800">{recipe.nutrition?.carbs || 45}g</strong>
              </div>
              <div className="p-3 rounded-2xl bg-cream-100 border border-forest-100">
                <span className="text-[10px] uppercase font-semibold text-forest-400 block">Fat</span>
                <strong className="text-base font-bold text-forest-700">{recipe.nutrition?.fat || 14}g</strong>
              </div>
            </div>

            <button
              onClick={handleLogMeal}
              className={`btn-primary w-full py-2.5 text-xs ${
                loggedMeal ? 'bg-amber-400 text-forest-950' : ''
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>{loggedMeal ? '✓ Logged to Daily Tracker!' : '+ Log to Nutrition Tracker'}</span>
            </button>
          </div>

          {/* COOK CTA */}
          <div className="card p-6 bg-forest-50 border border-forest-200 text-center space-y-3">
            <h3 className="font-display text-lg font-semibold text-forest-900">Ready to Cook?</h3>
            <p className="text-xs text-forest-600">Step-by-step cooking mode with built-in voice directions and timers.</p>
            <button onClick={startCooking} className="btn-primary w-full">
              <ChefHat className="w-4 h-4" /> Start Cooking Mode
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
