import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useRouter } from '@/router/Router';
import { ChefHat, ArrowRight, ArrowLeft, Check, Sparkles, AlertCircle } from 'lucide-react';

export default function Onboarding() {
  const { userProfile, setUserProfile, setPreferences } = useApp();
  const { navigate } = useRouter();

  const [step, setStep] = useState(1);
  const [allergies, setAllergies] = useState<string[]>(userProfile.allergies || []);
  const [healthIssues, setHealthIssues] = useState<string>(userProfile.healthIssues || '');
  const [dietaryType, setDietaryType] = useState<string>(userProfile.dietaryType || 'Omnivore');
  const [favouriteCuisines, setFavouriteCuisines] = useState<string[]>(userProfile.favouriteCuisines || ['Italian', 'Indian', 'Mexican']);
  const [dislikedFoods, setDislikedFoods] = useState<string[]>(userProfile.dislikedFoods || []);
  const [dislikeInput, setDislikeInput] = useState('');
  const [servings, setServings] = useState<number>(userProfile.defaultServings || 2);
  const [cookingSkill, setCookingSkill] = useState<'beginner' | 'intermediate' | 'advanced'>(userProfile.cookingSkill || 'beginner');
  const [maxPrepTime, setMaxPrepTime] = useState<number>(userProfile.maxPrepTime || 30);

  const allergyList = [
    { id: 'nuts', name: 'Tree Nuts', emoji: '🥜' },
    { id: 'peanuts', name: 'Peanuts', emoji: '🥜' },
    { id: 'dairy', name: 'Dairy', emoji: '🥛' },
    { id: 'gluten', name: 'Gluten', emoji: '🌾' },
    { id: 'eggs', name: 'Eggs', emoji: '🥚' },
    { id: 'shellfish', name: 'Shellfish', emoji: '🦐' },
    { id: 'fish', name: 'Fish', emoji: '🐟' },
    { id: 'soy', name: 'Soy', emoji: '🫘' },
    { id: 'sesame', name: 'Sesame', emoji: '🌿' },
  ];

  const diets = [
    { id: 'Omnivore', label: 'Omnivore', emoji: '🍖' },
    { id: 'Vegetarian', label: 'Vegetarian', emoji: '🥗' },
    { id: 'Vegan', label: 'Vegan', emoji: '🌱' },
    { id: 'Pescatarian', label: 'Pescatarian', emoji: '🐠' },
    { id: 'Keto', label: 'Keto', emoji: '🥩' },
    { id: 'Halal', label: 'Halal', emoji: '✅' },
  ];

  const cuisines = [
    'Italian', 'Indian', 'Mexican', 'Chinese', 'Japanese',
    'Thai', 'Mediterranean', 'American', 'French', 'Korean', 'Middle Eastern',
  ];

  const commonDislikes = ['Mushrooms', 'Olives', 'Blue Cheese', 'Anchovies', 'Coriander', 'Raw Onion', 'Liver'];

  const toggleAllergy = (name: string) => {
    setAllergies((prev) => (prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name]));
  };

  const toggleCuisine = (c: string) => {
    setFavouriteCuisines((prev) => (prev.includes(c) ? prev.filter((item) => item !== c) : [...prev, c]));
  };

  const addDislike = (name: string) => {
    const clean = name.trim();
    if (!clean || dislikedFoods.some((d) => d.toLowerCase() === clean.toLowerCase())) return;
    setDislikedFoods((prev) => [...prev, clean]);
    setDislikeInput('');
  };

  const removeDislike = (name: string) => {
    setDislikedFoods((prev) => prev.filter((d) => d !== name));
  };

  const handleFinish = () => {
    const profile = {
      allergies,
      healthIssues,
      dietaryType,
      favouriteCuisines,
      dislikedFoods,
      defaultServings: servings,
      cookingSkill,
      maxPrepTime,
    };
    setUserProfile(profile);
    setPreferences((prev) => ({
      ...prev,
      allergies,
      disliked: dislikedFoods,
      servings,
      diet: dietaryType as any,
    }));
    navigate('/discover');
  };

  return (
    <div className="container-max section-pad py-10 sm:py-16">
      <div className="max-w-2xl mx-auto">
        {/* HEADER */}
        <div className="text-center mb-8 animate-fade-up">
          <div className="inline-grid place-items-center w-12 h-12 rounded-2xl bg-forest-500 text-white shadow-soft mb-3">
            <ChefHat className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-forest-900 dark:text-cream-50">
            Personalize Your Kitchen
          </h1>
          <p className="mt-2 text-forest-600 text-sm sm:text-base">
            Set your dietary preferences, allergies, and cooking defaults.
          </p>

          {/* PROGRESS BAR */}
          <div className="mt-6 flex items-center justify-center gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`h-2 rounded-full transition-all duration-300 ${
                  step === i
                    ? 'w-10 bg-forest-500'
                    : step > i
                    ? 'w-6 bg-forest-300'
                    : 'w-6 bg-forest-100'
                }`}
              />
            ))}
          </div>
        </div>

        {/* STEP 1: ALLERGIES & HEALTH */}
        {step === 1 && (
          <div className="card p-6 sm:p-10 space-y-6 animate-fade-up">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-forest-500">Step 1 of 4</span>
              <h2 className="font-display text-2xl font-semibold text-forest-900 mt-1">
                Allergies &amp; Health Profile
              </h2>
              <p className="text-sm text-forest-600 mt-1">
                Select any ingredients we should strictly avoid in all recipes.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-forest-500 mb-2">Food Allergies</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {allergyList.map((a) => {
                  const selected = allergies.includes(a.name);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => toggleAllergy(a.name)}
                      className={`p-3 rounded-2xl border text-left flex items-center justify-between transition ${
                        selected
                          ? 'bg-clay-50 border-clay-300 text-clay-700 shadow-soft'
                          : 'bg-white border-forest-100 text-forest-800 hover:bg-forest-50'
                      }`}
                    >
                      <span className="flex items-center gap-2 text-xs font-semibold">
                        <span>{a.emoji}</span>
                        <span>{a.name}</span>
                      </span>
                      {selected && <Check className="w-3.5 h-3.5 text-clay-500" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-forest-500 mb-1">
                Health Conditions / Dietary Notes (Optional)
              </label>
              <textarea
                value={healthIssues}
                onChange={(e) => setHealthIssues(e.target.value)}
                placeholder="e.g. Type 2 diabetes, low sodium, high blood pressure, lactose intolerance..."
                rows={2}
                className="w-full px-4 py-2.5 rounded-2xl border border-forest-200 bg-white text-sm text-forest-800 focus:outline-none focus:border-forest-500 shadow-soft"
              />
            </div>

            <div className="pt-4 flex justify-end">
              <button onClick={() => setStep(2)} className="btn-primary">
                Next: Diet &amp; Cuisines <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: DIET & CUISINES */}
        {step === 2 && (
          <div className="card p-6 sm:p-10 space-y-6 animate-fade-up">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-forest-500">Step 2 of 4</span>
              <h2 className="font-display text-2xl font-semibold text-forest-900 mt-1">
                Dietary Style &amp; Cuisines
              </h2>
              <p className="text-sm text-forest-600 mt-1">
                Pick your overall eating style and favorite flavor profiles.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-forest-500 mb-2">Dietary Pattern</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {diets.map((d) => {
                  const selected = dietaryType === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDietaryType(d.id)}
                      className={`p-3 rounded-2xl border text-center transition ${
                        selected
                          ? 'bg-forest-500 text-white border-forest-500 shadow-soft'
                          : 'bg-white border-forest-100 text-forest-800 hover:bg-forest-50'
                      }`}
                    >
                      <span className="text-lg block mb-0.5">{d.emoji}</span>
                      <strong className="text-xs font-semibold">{d.label}</strong>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-forest-500 mb-2">
                Favorite Cuisines (Pick any)
              </label>
              <div className="flex flex-wrap gap-2">
                {cuisines.map((c) => {
                  const selected = favouriteCuisines.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => toggleCuisine(c)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition ${
                        selected
                          ? 'bg-forest-500 text-white shadow-soft'
                          : 'bg-white border border-forest-100 text-forest-700 hover:bg-forest-50'
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between">
              <button onClick={() => setStep(1)} className="btn-ghost">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={() => setStep(3)} className="btn-primary">
                Next: Foods to Avoid <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: FOODS TO AVOID */}
        {step === 3 && (
          <div className="card p-6 sm:p-10 space-y-6 animate-fade-up">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-forest-500">Step 3 of 4</span>
              <h2 className="font-display text-2xl font-semibold text-forest-900 mt-1">
                Foods You Dislike
              </h2>
              <p className="text-sm text-forest-600 mt-1">
                Ingredients you never want in your recipes.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-forest-500 mb-1">Add Disliked Food</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={dislikeInput}
                  onChange={(e) => setDislikeInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addDislike(dislikeInput))}
                  placeholder="e.g. mushrooms, liver, anchovies..."
                  className="flex-1 px-4 py-2.5 rounded-2xl border border-forest-200 bg-white text-sm text-forest-800 focus:outline-none focus:border-forest-500 shadow-soft"
                />
                <button
                  type="button"
                  onClick={() => addDislike(dislikeInput)}
                  className="btn-secondary px-4 text-xs font-semibold"
                >
                  + Add
                </button>
              </div>
            </div>

            {dislikedFoods.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {dislikedFoods.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-clay-50 border border-clay-200 text-clay-700"
                  >
                    <span>{item}</span>
                    <button
                      type="button"
                      onClick={() => removeDislike(item)}
                      className="hover:text-clay-900 font-bold"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase text-forest-400 mb-2">Common Dislikes (Tap to add)</label>
              <div className="flex flex-wrap gap-1.5">
                {commonDislikes.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => addDislike(d)}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-cream-100 hover:bg-forest-50 text-forest-700 transition"
                  >
                    + {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between">
              <button onClick={() => setStep(2)} className="btn-ghost">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={() => setStep(4)} className="btn-primary">
                Next: Cooking Defaults <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: COOKING DEFAULTS */}
        {step === 4 && (
          <div className="card p-6 sm:p-10 space-y-6 animate-fade-up">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-forest-500">Step 4 of 4</span>
              <h2 className="font-display text-2xl font-semibold text-forest-900 mt-1">
                Cooking Defaults
              </h2>
              <p className="text-sm text-forest-600 mt-1">
                Set standard portion sizes and time limits for recipe matching.
              </p>
            </div>

            {/* Servings */}
            <div>
              <label className="block text-xs font-semibold uppercase text-forest-500 mb-2">Default Servings</label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.max(1, s - 1))}
                  className="w-10 h-10 rounded-2xl bg-white border border-forest-200 text-forest-800 text-lg font-bold hover:bg-forest-50 shadow-soft"
                >
                  −
                </button>
                <span className="text-2xl font-display font-semibold text-forest-900 min-w-8 text-center">
                  {servings}
                </span>
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.min(12, s + 1))}
                  className="w-10 h-10 rounded-2xl bg-white border border-forest-200 text-forest-800 text-lg font-bold hover:bg-forest-50 shadow-soft"
                >
                  +
                </button>
                <span className="text-xs text-forest-500 font-medium">people</span>
              </div>
            </div>

            {/* Cooking Skill */}
            <div>
              <label className="block text-xs font-semibold uppercase text-forest-500 mb-2">Cooking Skill Level</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'beginner', label: 'Beginner', emoji: '🌱' },
                  { id: 'intermediate', label: 'Home Cook', emoji: '🍳' },
                  { id: 'advanced', label: 'Advanced', emoji: '👨‍🍳' },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setCookingSkill(s.id as any)}
                    className={`p-3 rounded-2xl border text-center transition ${
                      cookingSkill === s.id
                        ? 'bg-forest-500 text-white border-forest-500 shadow-soft'
                        : 'bg-white border-forest-100 text-forest-800 hover:bg-forest-50'
                    }`}
                  >
                    <span className="text-lg block mb-0.5">{s.emoji}</span>
                    <strong className="text-xs font-semibold">{s.label}</strong>
                  </button>
                ))}
              </div>
            </div>

            {/* Max Cooking Time */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold uppercase text-forest-500">Max Cook Time</label>
                <span className="text-xs font-bold text-forest-700">{maxPrepTime} mins</span>
              </div>
              <input
                type="range"
                min={15}
                max={90}
                step={5}
                value={maxPrepTime}
                onChange={(e) => setMaxPrepTime(parseInt(e.target.value))}
                className="w-full accent-forest-500"
              />
            </div>

            <div className="pt-4 flex items-center justify-between">
              <button onClick={() => setStep(3)} className="btn-ghost">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button onClick={handleFinish} className="btn-primary text-base py-3 px-6">
                <Sparkles className="w-4 h-4" /> Let's Start Cooking!
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
