import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Flame,
  Plus,
  Trash2,
  Search,
  Sparkles,
  Dumbbell,
  Target,
  TrendingUp,
  Droplet,
  Check,
  RotateCcw,
  UtensilsCrossed,
  Layers,
  Info,
} from 'lucide-react';
import { FOOD_CALORIE_DATABASE } from '@/data/nutritionDatabase';
import type { FoodCalorieItem, MealCategory } from '@/types';

export default function NutritionTracker() {
  const {
    loggedMeals,
    dailyTarget,
    setDailyTarget,
    addLoggedMeal,
    removeLoggedMeal,
    clearLoggedMeals,
    waterLiters,
    addWater,
    resetWater,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');
  const [selectedMealType, setSelectedMealType] = useState<MealCategory>('lunch');
  const [activeTab, setActiveTab] = useState<'tracker' | 'directory' | 'calculator'>('tracker');
  const [customFoodName, setCustomFoodName] = useState('');
  const [customCalories, setCustomCalories] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFat, setCustomFat] = useState('');

  // Target Calculator Form state
  const [weightKg, setWeightKg] = useState('70');
  const [heightCm, setHeightCm] = useState('175');
  const [age, setAge] = useState('25');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [activityLevel, setActivityLevel] = useState<'sedentary' | 'moderate' | 'active' | 'athlete'>('moderate');
  const [fitnessGoal, setFitnessGoal] = useState<'gym_muscle' | 'fat_loss' | 'maintenance'>('gym_muscle');
  const [calculatorSaved, setCalculatorSaved] = useState(false);

  // Aggregated totals
  const totalCalories = loggedMeals.reduce((acc, m) => acc + m.calories * m.servings, 0);
  const totalProtein = loggedMeals.reduce((acc, m) => acc + m.protein * m.servings, 0);
  const totalCarbs = loggedMeals.reduce((acc, m) => acc + m.carbs * m.servings, 0);
  const totalFat = loggedMeals.reduce((acc, m) => acc + m.fat * m.servings, 0);

  const caloriePercentage = Math.min(100, Math.round((totalCalories / dailyTarget.calories) * 100));
  const proteinPercentage = Math.min(100, Math.round((totalProtein / dailyTarget.protein) * 100));
  const carbsPercentage = Math.min(100, Math.round((totalCarbs / dailyTarget.carbs) * 100));
  const fatPercentage = Math.min(100, Math.round((totalFat / dailyTarget.fat) * 100));
  const remainingCalories = Math.max(0, dailyTarget.calories - totalCalories);

  // Categories
  const mealCategories: { id: MealCategory; label: string; icon: string }[] = [
    { id: 'breakfast', label: 'Breakfast', icon: '🍳' },
    { id: 'lunch', label: 'Lunch', icon: '🥗' },
    { id: 'dinner', label: 'Dinner', icon: '🍲' },
    { id: 'snack', label: 'Snacks & Fuel', icon: '🍎' },
  ];

  // Filtered food catalog
  const filteredFoods = FOOD_CALORIE_DATABASE.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());

    if (selectedCategoryFilter === 'All') return matchesSearch;
    if (selectedCategoryFilter === 'Gym Staples') return matchesSearch && item.tags.includes('Gym Staple');
    if (selectedCategoryFilter === 'High Protein') return matchesSearch && item.protein >= 15;
    if (selectedCategoryFilter === 'Low Calorie') return matchesSearch && item.calories <= 100;
    return matchesSearch && item.category.includes(selectedCategoryFilter);
  });

  const handleLogFoodItem = (item: FoodCalorieItem) => {
    addLoggedMeal({
      name: item.name,
      emoji: item.emoji,
      mealCategory: selectedMealType,
      servings: 1,
      calories: item.calories,
      protein: item.protein,
      carbs: item.carbs,
      fat: item.fat,
      fiber: item.fiber,
      sourceType: 'ingredient',
    });
  };

  const handleLogCustomFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customFoodName.trim() || !customCalories) return;

    addLoggedMeal({
      name: customFoodName.trim(),
      emoji: '🍽️',
      mealCategory: selectedMealType,
      servings: 1,
      calories: parseFloat(customCalories) || 0,
      protein: parseFloat(customProtein) || 0,
      carbs: parseFloat(customCarbs) || 0,
      fat: parseFloat(customFat) || 0,
      sourceType: 'custom',
    });

    setCustomFoodName('');
    setCustomCalories('');
    setCustomProtein('');
    setCustomCarbs('');
    setCustomFat('');
  };

  const handleCalculateTargets = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(weightKg) || 70;
    const h = parseFloat(heightCm) || 175;
    const a = parseFloat(age) || 25;

    // Harris-Benedict BMR
    let bmr = 10 * w + 6.25 * h - 5 * a;
    bmr += gender === 'male' ? 5 : -161;

    // Activity multiplier
    const actMap = { sedentary: 1.2, moderate: 1.45, active: 1.65, athlete: 1.85 };
    let tdee = bmr * actMap[activityLevel];

    let targetCal = Math.round(tdee);
    let targetProtein = Math.round(w * 2.0); // 2g/kg

    if (fitnessGoal === 'gym_muscle') {
      targetCal += 300;
      targetProtein = Math.round(w * 2.2);
    } else if (fitnessGoal === 'fat_loss') {
      targetCal -= 450;
      targetProtein = Math.round(w * 2.2);
    }

    const targetFat = Math.round((targetCal * 0.25) / 9);
    const targetCarbs = Math.max(50, Math.round((targetCal - (targetProtein * 4 + targetFat * 9)) / 4));
    const targetWater = Math.round((w * 0.04) * 10) / 10;

    setDailyTarget({
      calories: targetCal,
      protein: targetProtein,
      carbs: targetCarbs,
      fat: targetFat,
      waterLiters: targetWater,
    });

    setCalculatorSaved(true);
    setTimeout(() => setCalculatorSaved(false), 3000);
  };

  return (
    <div className="container-max section-pad py-10 sm:py-14 space-y-10">
      {/* HEADER BANNER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-forest-100 animate-fade-up">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-forest-100 text-forest-800 flex items-center gap-1.5 shadow-soft">
              <Flame className="w-3.5 h-3.5 text-forest-600 animate-pulse" />
              <span>Smart Nutrition &amp; Macro Tracker</span>
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-forest-900 dark:text-cream-50">
            Daily Fuel &amp; Nutrition
          </h1>
          <p className="mt-2 text-forest-600 text-base sm:text-lg max-w-2xl">
            Track daily calories, macros, hydration, and search the verified food catalog to reach your targets.
          </p>
        </div>

        {/* TABS */}
        <div className="flex items-center gap-2 self-start md:self-auto bg-cream-100 p-1.5 rounded-2xl border border-forest-100 shadow-soft">
          <button
            onClick={() => setActiveTab('tracker')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
              activeTab === 'tracker'
                ? 'bg-forest-500 text-white shadow-soft'
                : 'text-forest-700 hover:text-forest-900'
            }`}
          >
            Daily Tracker
          </button>
          <button
            onClick={() => setActiveTab('directory')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
              activeTab === 'directory'
                ? 'bg-forest-500 text-white shadow-soft'
                : 'text-forest-700 hover:text-forest-900'
            }`}
          >
            Food Catalog
          </button>
          <button
            onClick={() => setActiveTab('calculator')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
              activeTab === 'calculator'
                ? 'bg-forest-500 text-white shadow-soft'
                : 'text-forest-700 hover:text-forest-900'
            }`}
          >
            Target Calculator
          </button>
        </div>
      </div>

      {/* TAB 1: DAILY TRACKER */}
      {activeTab === 'tracker' && (
        <div className="space-y-8 animate-fade-up">
          {/* TOP SUMMARY CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Calories Card */}
            <div className="card p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-forest-500">Calories</span>
                <span className="p-2 rounded-xl bg-forest-50 text-forest-600 shadow-soft">
                  <Flame className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-4">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-display font-semibold text-forest-900">{totalCalories}</span>
                  <span className="text-xs text-forest-500 font-medium">/ {dailyTarget.calories} kcal</span>
                </div>
                <div className="mt-3 w-full bg-forest-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-forest-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${caloriePercentage}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-forest-600 font-medium">
                  {remainingCalories > 0 ? `${remainingCalories} kcal remaining` : 'Target reached! 🎉'}
                </p>
              </div>
            </div>

            {/* Protein Card */}
            <div className="card p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-forest-500">Protein</span>
                <span className="p-2 rounded-xl bg-forest-50 text-forest-600 shadow-soft">
                  <Dumbbell className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-4">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-display font-semibold text-forest-900">{Math.round(totalProtein)}g</span>
                  <span className="text-xs text-forest-500 font-medium">/ {dailyTarget.protein}g</span>
                </div>
                <div className="mt-3 w-full bg-forest-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-forest-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${proteinPercentage}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-forest-600 font-medium">{proteinPercentage}% of daily goal</p>
              </div>
            </div>

            {/* Carbs Card */}
            <div className="card p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-forest-500">Carbs</span>
                <span className="p-2 rounded-xl bg-amber-50 text-amber-600 shadow-soft">
                  <Sparkles className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-4">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-display font-semibold text-forest-900">{Math.round(totalCarbs)}g</span>
                  <span className="text-xs text-forest-500 font-medium">/ {dailyTarget.carbs}g</span>
                </div>
                <div className="mt-3 w-full bg-amber-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-amber-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${carbsPercentage}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-forest-600 font-medium">{carbsPercentage}% of daily goal</p>
              </div>
            </div>

            {/* Water Tracker Card */}
            <div className="card p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-forest-500">Hydration</span>
                <span className="p-2 rounded-xl bg-blue-50 text-blue-600 shadow-soft">
                  <Droplet className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-4">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-display font-semibold text-forest-900">{waterLiters}L</span>
                  <span className="text-xs text-forest-500 font-medium">/ {dailyTarget.waterLiters}L</span>
                </div>
                <div className="mt-3 flex items-center gap-1.5">
                  <button
                    onClick={() => addWater(0.25)}
                    className="flex-1 py-1.5 rounded-lg bg-forest-50 hover:bg-forest-100 text-forest-800 text-xs font-semibold transition"
                  >
                    +250ml
                  </button>
                  <button
                    onClick={() => addWater(0.5)}
                    className="flex-1 py-1.5 rounded-lg bg-forest-50 hover:bg-forest-100 text-forest-800 text-xs font-semibold transition"
                  >
                    +500ml
                  </button>
                  <button
                    onClick={resetWater}
                    className="p-1.5 rounded-lg text-forest-400 hover:text-forest-700 transition"
                    title="Reset Water"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* MEAL LOG SECTION */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left 2 Cols: Logged Meals by Category */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold text-forest-900">Today's Meals</h2>
                {loggedMeals.length > 0 && (
                  <button
                    onClick={clearLoggedMeals}
                    className="text-xs text-clay-500 hover:text-clay-700 font-medium transition"
                  >
                    Clear All
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {mealCategories.map((cat) => {
                  const items = loggedMeals.filter((m) => m.mealCategory === cat.id);
                  const catCal = items.reduce((acc, m) => acc + m.calories * m.servings, 0);

                  return (
                    <div key={cat.id} className="card p-6 space-y-4">
                      <div className="flex items-center justify-between border-b border-forest-100 pb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{cat.icon}</span>
                          <h3 className="font-display font-semibold text-base text-forest-900">{cat.label}</h3>
                          <span className="text-xs text-forest-500 font-medium">({items.length})</span>
                        </div>
                        <span className="text-xs font-semibold text-forest-700 bg-forest-50 px-3 py-1 rounded-full">
                          {catCal} kcal
                        </span>
                      </div>

                      {items.length === 0 ? (
                        <p className="text-xs text-forest-400 italic py-1">No meals logged for {cat.label.toLowerCase()} yet.</p>
                      ) : (
                        <div className="space-y-2">
                          {items.map((meal) => (
                            <div
                              key={meal.id}
                              className="flex items-center justify-between p-3 rounded-2xl bg-white border border-forest-100 hover:border-forest-200 transition"
                            >
                              <div className="flex items-center gap-3">
                                <span className="text-lg">{meal.emoji}</span>
                                <div>
                                  <h4 className="text-sm font-semibold text-forest-900">{meal.name}</h4>
                                  <div className="flex items-center gap-2 text-xs text-forest-500 font-medium mt-0.5">
                                    <span>{meal.calories} kcal</span>
                                    <span>•</span>
                                    <span>P: {meal.protein}g</span>
                                    <span>•</span>
                                    <span>C: {meal.carbs}g</span>
                                    <span>•</span>
                                    <span>F: {meal.fat}g</span>
                                  </div>
                                </div>
                              </div>

                              <button
                                onClick={() => removeLoggedMeal(meal.id)}
                                className="p-1.5 rounded-lg text-forest-300 hover:text-clay-500 hover:bg-clay-50 transition"
                                title="Remove meal"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right 1 Col: Quick Custom Food Entry */}
            <div className="space-y-6">
              <div className="card p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-forest-50 text-forest-600">
                    <Plus className="w-4 h-4" />
                  </span>
                  <h3 className="font-display font-semibold text-lg text-forest-900">Log Food or Recipe</h3>
                </div>

                <form onSubmit={handleLogCustomFood} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-forest-500 mb-1">Meal Category</label>
                    <div className="grid grid-cols-2 gap-2">
                      {mealCategories.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setSelectedMealType(c.id)}
                          className={`py-2 px-3 rounded-xl text-xs font-semibold transition text-left flex items-center gap-1.5 ${
                            selectedMealType === c.id
                              ? 'bg-forest-500 text-white shadow-soft'
                              : 'bg-white border border-forest-100 text-forest-700 hover:bg-forest-50'
                          }`}
                        >
                          <span>{c.icon}</span>
                          <span>{c.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-forest-500 mb-1">Food / Dish Name</label>
                    <input
                      type="text"
                      required
                      value={customFoodName}
                      onChange={(e) => setCustomFoodName(e.target.value)}
                      placeholder="e.g. Scrambled Eggs & Avocado"
                      className="w-full px-4 py-2 rounded-xl border border-forest-200 bg-white text-sm text-forest-800 focus:outline-none focus:border-forest-500 shadow-soft"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-forest-500 mb-1">Calories (kcal)</label>
                      <input
                        type="number"
                        required
                        value={customCalories}
                        onChange={(e) => setCustomCalories(e.target.value)}
                        placeholder="350"
                        className="w-full px-3 py-2 rounded-xl border border-forest-200 bg-white text-sm text-forest-800 focus:outline-none focus:border-forest-500 shadow-soft"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase text-forest-500 mb-1">Protein (g)</label>
                      <input
                        type="number"
                        value={customProtein}
                        onChange={(e) => setCustomProtein(e.target.value)}
                        placeholder="25"
                        className="w-full px-3 py-2 rounded-xl border border-forest-200 bg-white text-sm text-forest-800 focus:outline-none focus:border-forest-500 shadow-soft"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-forest-500 mb-1">Carbs (g)</label>
                      <input
                        type="number"
                        value={customCarbs}
                        onChange={(e) => setCustomCarbs(e.target.value)}
                        placeholder="30"
                        className="w-full px-3 py-2 rounded-xl border border-forest-200 bg-white text-sm text-forest-800 focus:outline-none focus:border-forest-500 shadow-soft"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase text-forest-500 mb-1">Fat (g)</label>
                      <input
                        type="number"
                        value={customFat}
                        onChange={(e) => setCustomFat(e.target.value)}
                        placeholder="12"
                        className="w-full px-3 py-2 rounded-xl border border-forest-200 bg-white text-sm text-forest-800 focus:outline-none focus:border-forest-500 shadow-soft"
                      />
                    </div>
                  </div>

                  <button type="submit" className="btn-primary w-full mt-2">
                    + Add to {mealCategories.find((c) => c.id === selectedMealType)?.label}
                  </button>
                </form>
              </div>

              {/* Quick tip */}
              <div className="card p-6 bg-gradient-to-br from-forest-50 to-cream-100 border border-forest-100">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-forest-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-forest-900">Auto-Log from Recipes &amp; Reels</h4>
                    <p className="text-xs text-forest-600 mt-1 leading-relaxed">
                      Whenever you open any recommended recipe or viral trend, click <strong>+ Log Meal</strong> to automatically log its exact calories &amp; macros directly here!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FOOD CALORIE DIRECTORY */}
      {activeTab === 'directory' && (
        <div className="space-y-6 animate-fade-up">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-forest-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search food, ingredients, protein sources..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-forest-200 bg-white text-sm text-forest-800 focus:outline-none focus:border-forest-500 shadow-soft"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-forest-500 uppercase">Meal:</span>
              <select
                value={selectedMealType}
                onChange={(e) => setSelectedMealType(e.target.value as MealCategory)}
                className="px-3 py-1.5 rounded-xl border border-forest-200 bg-white text-xs font-semibold text-forest-800 shadow-soft"
              >
                {mealCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFoods.map((item) => (
              <div key={item.id} className="card p-5 flex flex-col justify-between hover:border-forest-300 transition">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{item.emoji}</span>
                      <div>
                        <h4 className="text-sm font-semibold text-forest-900">{item.name}</h4>
                        <span className="text-[11px] text-forest-500 font-medium">{item.servingSize}</span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-forest-50 text-forest-700 shadow-soft">
                      {item.calories} kcal
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                    <div className="p-2 rounded-xl bg-forest-50/70 border border-forest-100">
                      <span className="text-[10px] uppercase font-semibold text-forest-500 block">Protein</span>
                      <strong className="text-xs font-bold text-forest-700">{item.protein}g</strong>
                    </div>
                    <div className="p-2 rounded-xl bg-amber-50/70 border border-amber-100">
                      <span className="text-[10px] uppercase font-semibold text-amber-600 block">Carbs</span>
                      <strong className="text-xs font-bold text-amber-800">{item.carbs}g</strong>
                    </div>
                    <div className="p-2 rounded-xl bg-cream-100 border border-forest-100">
                      <span className="text-[10px] uppercase font-semibold text-forest-400 block">Fat</span>
                      <strong className="text-xs font-bold text-forest-700">{item.fat}g</strong>
                    </div>
                  </div>

                  {item.gymBenefit && (
                    <p className="mt-3 text-[11px] text-forest-600 leading-relaxed bg-cream-50 p-2.5 rounded-xl border border-forest-100">
                      💡 {item.gymBenefit}
                    </p>
                  )}
                </div>

                <button
                  onClick={() => handleLogFoodItem(item)}
                  className="btn-secondary py-2 px-3 text-xs w-full mt-4 flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log to {mealCategories.find((c) => c.id === selectedMealType)?.label}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: TARGET CALCULATOR */}
      {activeTab === 'calculator' && (
        <div className="max-w-2xl mx-auto card p-6 sm:p-10 space-y-8 animate-fade-up">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-forest-50 text-forest-600">
                <Target className="w-5 h-5" />
              </span>
              <h2 className="font-display text-2xl font-semibold text-forest-900">Personal Nutrition Calculator</h2>
            </div>
            <p className="text-sm text-forest-600 mt-1.5">
              Calculate science-based daily calories, protein, and hydration targets tailored to your body and goals.
            </p>
          </div>

          <form onSubmit={handleCalculateTargets} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-forest-500 mb-1">Weight (kg)</label>
                <input
                  type="number"
                  required
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-sm font-semibold text-forest-900 focus:outline-none focus:border-forest-500 shadow-soft"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-forest-500 mb-1">Height (cm)</label>
                <input
                  type="number"
                  required
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-sm font-semibold text-forest-900 focus:outline-none focus:border-forest-500 shadow-soft"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-forest-500 mb-1">Age (years)</label>
                <input
                  type="number"
                  required
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-forest-200 bg-white text-sm font-semibold text-forest-900 focus:outline-none focus:border-forest-500 shadow-soft"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-forest-500 mb-1.5">Activity Level</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'sedentary', label: 'Sedentary', desc: 'Desk job' },
                  { id: 'moderate', label: 'Moderate', desc: '3–4 workouts' },
                  { id: 'active', label: 'Active', desc: '5–6 workouts' },
                  { id: 'athlete', label: 'Athlete', desc: 'Daily intense' },
                ].map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => setActivityLevel(act.id as any)}
                    className={`p-3 rounded-2xl border text-left transition ${
                      activityLevel === act.id
                        ? 'bg-forest-500 text-white border-forest-500 shadow-soft'
                        : 'bg-white border-forest-100 text-forest-800 hover:bg-forest-50'
                    }`}
                  >
                    <strong className="text-xs font-semibold block">{act.label}</strong>
                    <span className="text-[11px] opacity-80">{act.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-forest-500 mb-1.5">Fitness Goal</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'gym_muscle', label: 'Build Muscle', icon: '💪' },
                  { id: 'fat_loss', label: 'Fat Loss', icon: '🔥' },
                  { id: 'maintenance', label: 'Maintain', icon: '⚖️' },
                ].map((goal) => (
                  <button
                    key={goal.id}
                    type="button"
                    onClick={() => setFitnessGoal(goal.id as any)}
                    className={`p-3 rounded-2xl border text-center transition ${
                      fitnessGoal === goal.id
                        ? 'bg-forest-500 text-white border-forest-500 shadow-soft'
                        : 'bg-white border-forest-100 text-forest-800 hover:bg-forest-50'
                    }`}
                  >
                    <span className="text-xl block mb-1">{goal.icon}</span>
                    <strong className="text-xs font-semibold">{goal.label}</strong>
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="btn-primary w-full text-base py-3">
              {calculatorSaved ? '✓ Daily Targets Updated!' : 'Calculate & Save Daily Targets'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
