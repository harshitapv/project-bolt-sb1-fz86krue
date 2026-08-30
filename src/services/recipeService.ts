import type { Recipe, Preferences, RecipeIngredient, RecipeStep, Substitution, NutritionInfo, UserProfile } from '../types';

const THEMEALDB_BASE = 'https://www.themealdb.com/api/json/v1/1';

// In-memory cache for meal lookups to avoid repeated network calls
const mealDetailsCache: Map<string, any> = new Map();
const ingredientSearchCache: Map<string, string[]> = new Map();

// ── Common Ingredient Normalization Map ────────────────────────────────────
const INGREDIENT_NORMALIZATION_MAP: Record<string, string> = {
  tomatoes: 'tomato',
  'cherry tomatoes': 'tomato',
  'fresh tomatoes': 'tomato',
  'tomato sauce': 'tomato',
  'diced tomatoes': 'tomato',
  potatoes: 'potato',
  'baby potatoes': 'potato',
  'boiled potatoes': 'potato',
  'russet potatoes': 'potato',
  onions: 'onion',
  'red onion': 'onion',
  'white onion': 'onion',
  'yellow onion': 'onion',
  'spring onions': 'spring onions',
  scallions: 'spring onions',
  'chicken breast': 'chicken_breast',
  'chicken breasts': 'chicken_breast',
  'chicken thighs': 'chicken',
  'cooked chicken': 'chicken',
  'chicken pieces': 'chicken',
  poultry: 'chicken',
  eggs: 'egg',
  'egg whites': 'egg',
  'boiled eggs': 'egg',
  'bell pepper': 'bell_pepper',
  'bell peppers': 'bell_pepper',
  capsicum: 'bell_pepper',
  'green pepper': 'bell_pepper',
  'red pepper': 'bell_pepper',
  chillies: 'chilli',
  chilis: 'chilli',
  'chili pepper': 'chilli',
  'chili flakes': 'chilli',
  garlics: 'garlic',
  'garlic cloves': 'garlic',
  'minced garlic': 'garlic',
  'fresh garlic': 'garlic',
  mushrooms: 'mushroom',
  'button mushrooms': 'mushroom',
  cheeses: 'cheese',
  cheddar: 'cheddar_cheese',
  mozzarella: 'mozzarella',
  parmesan: 'parmesan',
  feta: 'feta',
  breads: 'bread',
  toast: 'bread',
  'sandwich bread': 'bread',
  'brioche bread': 'bread',
  rices: 'rice',
  'basmati rice': 'rice',
  'white rice': 'rice',
  'brown rice': 'rice',
  noodles: 'noodles',
  pasta: 'pasta',
  spaghetti: 'spaghetti',
  macaroni: 'macaroni',
  penne: 'pasta',
  milks: 'milk',
  'whole milk': 'milk',
  'cow milk': 'milk',
  butters: 'butter',
  'salted butter': 'butter',
  'olive oil': 'olive_oil',
  'cooking oil': 'oil',
  'vegetable oil': 'oil',
  spinachs: 'spinach',
  'baby spinach': 'spinach',
  tofus: 'tofu',
  'firm tofu': 'tofu',
  broccolis: 'broccoli',
  carrots: 'carrot',
  lemons: 'lemon',
  'lemon juice': 'lemon',
  limes: 'lime',
  soybeans: 'soy_sauce',
  soya: 'soy_sauce',
  'soy sauce': 'soy_sauce',
};

// ── Kitchen Substitutions Engine ──────────────────────────────────────────
const COMMON_SUBSTITUTIONS: Record<string, { substitutes: string[]; reason: string }> = {
  butter: { substitutes: ['Olive Oil', 'Vegetable Oil', 'Ghee', 'Margarine'], reason: 'Fat & moisture source for cooking and richness' },
  milk: { substitutes: ['Heavy Cream + Water', 'Almond Milk', 'Oat Milk', 'Yogurt'], reason: 'Liquid dairy base' },
  'heavy cream': { substitutes: ['Milk + Butter', 'Greek Yogurt', 'Coconut Cream'], reason: 'Thickening and creaminess' },
  'parmesan cheese': { substitutes: ['Cheddar Cheese', 'Gouda', 'Nutritional Yeast'], reason: 'Salty, savory umami cheese topping' },
  'cheddar cheese': { substitutes: ['Mozzarella', 'Gouda', 'Paneer'], reason: 'Melting cheese' },
  'soy sauce': { substitutes: ['Tamari', 'Worcestershire Sauce', 'Salt + Splash of Vinegar'], reason: 'Salty umami liquid seasoning' },
  lemon: { substitutes: ['Lime', 'White Vinegar', 'Apple Cider Vinegar'], reason: 'Bright citrus acidity' },
  garlic: { substitutes: ['Garlic Powder', 'Shallots', 'Onion Powder'], reason: 'Aromatic pungency' },
  onion: { substitutes: ['Shallots', 'Spring Onions', 'Leeks', 'Onion Powder'], reason: 'Savory sweet aromatic base' },
  egg: { substitutes: ['Flaxseed Meal + Water', 'Mashed Banana', 'Silken Tofu', 'Commercial Egg Replacer'], reason: 'Binder & moisture' },
  sugar: { substitutes: ['Honey', 'Maple Syrup', 'Brown Sugar'], reason: 'Sweetness balancer' },
  'olive oil': { substitutes: ['Sunflower Oil', 'Butter', 'Vegetable Oil'], reason: 'Cooking fat' },
  'chicken breast': { substitutes: ['Chicken Thighs', 'Firm Tofu', 'Paneer', 'Turkey Breast'], reason: 'Lean protein' },
  pasta: { substitutes: ['Egg Noodles', 'Rice Noodles', 'Zucchini Noodles'], reason: 'Carbohydrate base' },
};

/**
 * Normalizes user ingredient into TheMealDB friendly search term
 */
export function normalizeIngredient(raw: string): string {
  const clean = raw.trim().toLowerCase().replace(/[^a-z0-9 ]/g, '');
  if (INGREDIENT_NORMALIZATION_MAP[clean]) {
    return INGREDIENT_NORMALIZATION_MAP[clean];
  }
  // Try singularization
  if (clean.endsWith('s') && !clean.endsWith('ss')) {
    const singular = clean.slice(0, -1);
    if (INGREDIENT_NORMALIZATION_MAP[singular]) {
      return INGREDIENT_NORMALIZATION_MAP[singular];
    }
    return singular;
  }
  return clean;
}

/**
 * Fetch candidate meal summaries for a single ingredient from TheMealDB
 */
async function fetchMealsForSingleIngredient(ingredient: string): Promise<any[]> {
  const norm = normalizeIngredient(ingredient);
  const cacheKey = norm;

  if (ingredientSearchCache.has(cacheKey)) {
    const cachedIds = ingredientSearchCache.get(cacheKey) || [];
    return cachedIds.map((id) => ({ idMeal: id }));
  }

  try {
    const response = await fetch(`${THEMEALDB_BASE}/filter.php?i=${encodeURIComponent(norm)}`);
    if (!response.ok) return [];
    const data = await response.json();
    const meals = data?.meals || [];
    ingredientSearchCache.set(cacheKey, meals.map((m: any) => m.idMeal));
    return meals;
  } catch (err) {
    console.warn(`[TheMealDB] Error fetching ingredient "${ingredient}":`, err);
    return [];
  }
}

/**
 * Fetch full recipe details for a meal ID from TheMealDB
 */
export async function lookupMealDetails(idMeal: string): Promise<any | null> {
  if (mealDetailsCache.has(idMeal)) {
    return mealDetailsCache.get(idMeal);
  }

  try {
    const response = await fetch(`${THEMEALDB_BASE}/lookup.php?i=${encodeURIComponent(idMeal)}`);
    if (!response.ok) return null;
    const data = await response.json();
    const meal = data?.meals?.[0];
    if (meal) {
      mealDetailsCache.set(idMeal, meal);
    }
    return meal || null;
  } catch (err) {
    console.warn(`[TheMealDB] Error looking up meal ${idMeal}:`, err);
    return null;
  }
}

/**
 * Convert raw TheMealDB meal object into PantryChef Recipe format
 */
export function convertTheMealDBToRecipe(meal: any, userIngredients: string[]): Recipe {
  const rawIngredients: { name: string; measure: string }[] = [];

  for (let i = 1; i <= 20; i++) {
    const ingName = meal[`strIngredient${i}`];
    const ingMeasure = meal[`strMeasure${i}`];
    if (ingName && ingName.trim()) {
      rawIngredients.push({
        name: ingName.trim(),
        measure: (ingMeasure || '').trim(),
      });
    }
  }

  const normalizedUserList = userIngredients.map((u) => normalizeIngredient(u).toLowerCase());

  // Check matching ingredients
  const recipeIngredients: RecipeIngredient[] = rawIngredients.map((item) => {
    const normalizedItem = normalizeIngredient(item.name).toLowerCase();
    const isHave = normalizedUserList.some(
      (userIng) =>
        normalizedItem.includes(userIng) ||
        userIng.includes(normalizedItem) ||
        item.name.toLowerCase().includes(userIng) ||
        userIng.includes(item.name.toLowerCase())
    );

    const isOptional =
      item.measure.toLowerCase().includes('optional') ||
      item.measure.toLowerCase().includes('to serve') ||
      item.measure.toLowerCase().includes('garnish') ||
      item.name.toLowerCase().includes('salt') ||
      item.name.toLowerCase().includes('water') ||
      item.name.toLowerCase().includes('pepper');

    return {
      name: item.name,
      amount: item.measure || undefined,
      emoji: getIngredientEmoji(item.name),
      have: isHave,
      optional: isOptional,
    };
  });

  const coreIngredients = recipeIngredients.filter((i) => !i.optional);
  const haveCount = coreIngredients.filter((i) => i.have).length;
  const totalCore = coreIngredients.length || 1;

  // Percentage match
  const rawMatch = Math.round((haveCount / totalCore) * 100);
  const matchScore = Math.max(35, Math.min(99, rawMatch));

  const missing = recipeIngredients
    .filter((i) => !i.have && !i.optional)
    .map((i) => i.name);

  const optionalIngredients = recipeIngredients
    .filter((i) => i.optional)
    .map((i) => i.name);

  // Parse instruction steps
  const steps = parseInstructions(meal.strInstructions || '');

  // Estimated cooking time calculation based on category and instruction length
  const timeMinutes = estimateCookingTime(meal.strCategory, steps);

  // Estimated nutrition breakdown
  const nutrition: NutritionInfo = estimateNutrition(meal.strCategory, rawIngredients);

  // Look for substitutions for missing ingredients
  const substitutions: Substitution[] = [];
  missing.forEach((miss) => {
    const key = Object.keys(COMMON_SUBSTITUTIONS).find((k) =>
      miss.toLowerCase().includes(k) || k.includes(miss.toLowerCase())
    );
    if (key) {
      const match = COMMON_SUBSTITUTIONS[key];
      // Check if user has any of the substitutes
      const userSub = match.substitutes.find((sub) =>
        normalizedUserList.some((u) => sub.toLowerCase().includes(u))
      );
      substitutions.push({
        from: miss,
        to: userSub || match.substitutes[0],
        reason: match.reason,
      });
    }
  });

  // Dynamic why this matches
  const whyThisMatches: string[] = [
    `Matches ${haveCount} of your ${userIngredients.length} kitchen ingredients (${matchScore}% match)`,
  ];
  if (missing.length === 0) {
    whyThisMatches.push('Zero missing ingredients — ready to cook right now!');
  } else if (missing.length <= 2) {
    whyThisMatches.push(`Only ${missing.length} common pantry staple${missing.length > 1 ? 's' : ''} needed`);
  }
  if (meal.strArea) {
    whyThisMatches.push(`Authentic ${meal.strArea} flavor profile`);
  }
  if (timeMinutes <= 20) {
    whyThisMatches.push('Quick prep & cook time under 20 minutes');
  }

  return {
    id: `mealdb_${meal.idMeal}`,
    name: meal.strMeal,
    emoji: getMealEmoji(meal.strCategory),
    image: meal.strMealThumb || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    matchScore,
    cuisine: meal.strArea || 'International',
    category: meal.strCategory || 'Main Dish',
    mealType: meal.strCategory === 'Breakfast' || meal.strCategory === 'Dessert' ? meal.strCategory : 'Dinner',
    timeMinutes,
    difficulty: timeMinutes <= 20 ? 'Easy' : timeMinutes <= 35 ? 'Medium' : 'Hard',
    costEstimate: Math.max(30, Math.min(180, 25 + coreIngredients.length * 15)),
    servings: '2–3 servings',
    tags: [
      meal.strCategory || 'General',
      meal.strArea ? `${meal.strArea} Style` : 'Home Cooked',
      ...(meal.strTags ? meal.strTags.split(',').map((t: string) => t.trim()) : []),
    ].filter(Boolean),
    shortDescription: `A flavorful ${meal.strArea || 'classic'} ${meal.strCategory?.toLowerCase() || 'dish'} featuring ${rawIngredients.slice(0, 3).map((r) => r.name).join(', ')}.`,
    whyThisMatches,
    ingredients: recipeIngredients,
    missing,
    optionalIngredients,
    substitutions,
    steps,
    nutrition,
    sourceUrl: meal.strSource || meal.strYoutube || undefined,
    spicy: (meal.strTags || '').toLowerCase().includes('spicy') || rawIngredients.some((i) => i.name.toLowerCase().includes('chili')),
    healthy: (meal.strCategory || '').includes('Vegetarian') || (meal.strCategory || '').includes('Seafood'),
    quick: timeMinutes <= 20,
  };
}

/**
 * Multi-Ingredient Search & Ranking Engine
 */
export async function searchRecipesByIngredients(
  ingredients: string[],
  preferences?: Preferences
): Promise<Recipe[]> {
  if (!ingredients || ingredients.length === 0) return [];

  // Step 1: Normalize user ingredients
  const normalizedList = ingredients.map((i) => normalizeIngredient(i));

  // Step 2: Query filter.php?i= for each ingredient concurrently
  const mealSummaryPromises = normalizedList.map((ing) => fetchMealsForSingleIngredient(ing));
  const results = await Promise.all(mealSummaryPromises);

  // Step 3: Count frequency of each meal ID across ingredient queries
  const mealFrequency: Record<string, number> = {};
  results.forEach((mealList) => {
    mealList.forEach((m) => {
      if (m && m.idMeal) {
        mealFrequency[m.idMeal] = (mealFrequency[m.idMeal] || 0) + 1;
      }
    });
  });

  // Step 4: Sort meal IDs by highest ingredient intersection first
  let sortedMealIds = Object.keys(mealFrequency).sort(
    (a, b) => mealFrequency[b] - mealFrequency[a]
  );

  // Fallback: If no results found, search by broader category/letter
  if (sortedMealIds.length === 0) {
    try {
      const fallbackResp = await fetch(`${THEMEALDB_BASE}/search.php?s=${encodeURIComponent(ingredients[0] || 'chicken')}`);
      const fallbackData = await fallbackResp.json();
      if (fallbackData?.meals) {
        sortedMealIds = fallbackData.meals.map((m: any) => m.idMeal);
      }
    } catch (e) {
      console.warn('[TheMealDB] Fallback search error:', e);
    }
  }

  // Step 5: Lookup top candidates (limit to top 15 for responsiveness)
  const candidateIds = sortedMealIds.slice(0, 15);
  const detailPromises = candidateIds.map((id) => lookupMealDetails(id));
  const rawMeals = await Promise.all(detailPromises);

  // Step 6: Convert to Recipe format & compute match scores
  let recipes = rawMeals
    .filter(Boolean)
    .map((meal) => convertTheMealDBToRecipe(meal, ingredients));

  // Step 7: Apply User Constraints & Ranking
  if (preferences) {
    recipes = rankAndFilterRecipes(recipes, preferences);
  } else {
    recipes.sort((a, b) => b.matchScore - a.matchScore);
  }

  return recipes;
}

/**
 * Filter and Rank candidate recipes based on preferences
 */
export function rankAndFilterRecipes(recipes: Recipe[], prefs: Preferences): Recipe[] {
  const timeMap: Record<string, number> = {
    '10 minutes': 10,
    '20 minutes': 20,
    '30 minutes': 30,
    "I've got time": 120,
  };
  const maxTime = prefs.time ? timeMap[prefs.time] : 120;

  return recipes
    .filter((r) => {
      // Time filter (soft: allow slight tolerance if few matches)
      if (prefs.time && prefs.time !== "I've got time") {
        if (r.timeMinutes > maxTime + 10) return false;
      }

      // Dietary filter
      if (prefs.diet === 'Vegetarian') {
        const isVeg = r.category?.toLowerCase().includes('vegetarian') ||
          !r.ingredients.some((i) => isMeatIngredient(i.name));
        if (!isVeg) return false;
      }
      if (prefs.diet === 'Vegan') {
        const isVegan = !r.ingredients.some((i) => isAnimalProduct(i.name));
        if (!isVegan) return false;
      }

      // Disliked ingredients filter
      if (prefs.disliked && prefs.disliked.length > 0) {
        const hasDisliked = r.ingredients.some((i) =>
          prefs.disliked?.some((dis) => i.name.toLowerCase().includes(dis.toLowerCase()))
        );
        if (hasDisliked) return false;
      }

      return true;
    })
    .map((r) => {
      let finalScore = r.matchScore;

      // Bonus for exact time match
      if (prefs.time && r.timeMinutes <= maxTime) {
        finalScore += 5;
      }

      // Mood alignment bonus
      if (prefs.mood === 'Something spicy' && r.spicy) finalScore += 8;
      if (prefs.mood === 'Something healthy' && r.healthy) finalScore += 8;
      if (prefs.mood === 'Comfort food') finalScore += 4;

      // Penalty for missing ingredients if shopping tolerance is strict
      if (prefs.shopping === 'Only what I have') {
        finalScore -= r.missing.length * 8;
      } else if (prefs.shopping === 'One or two extra ingredients') {
        finalScore -= Math.max(0, r.missing.length - 2) * 6;
      }

      return {
        ...r,
        matchScore: Math.max(20, Math.min(99, finalScore)),
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}

// ── Helper parsing functions ───────────────────────────────────────────────

function parseInstructions(raw: string): RecipeStep[] {
  if (!raw) return [{ stepNumber: 1, title: 'Cook', instruction: 'Follow packaging instructions.' }];

  const lines = raw
    .split(/\r?\n|\.\s+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 15 && !l.toLowerCase().startsWith('step'));

  if (lines.length === 0) {
    return [{ stepNumber: 1, title: 'Prepare & Cook', instruction: raw.trim() }];
  }

  return lines.slice(0, 7).map((line, idx) => {
    let title = 'Cook & Combine';
    if (idx === 0) title = 'Preparation & Aromatics';
    else if (idx === 1) title = 'Sauté & Brown Ingredients';
    else if (idx === 2) title = 'Simmer & Season';
    else if (idx === lines.length - 1) title = 'Garnish & Serve Hot';

    return {
      stepNumber: idx + 1,
      title,
      instruction: line.endsWith('.') ? line : `${line}.`,
      estimatedMinutes: Math.max(2, Math.round(15 / Math.max(1, lines.length))),
    };
  });
}

function estimateCookingTime(category: string, steps: RecipeStep[]): number {
  const cat = (category || '').toLowerCase();
  if (cat.includes('breakfast') || cat.includes('starter') || cat.includes('dessert')) {
    return 15;
  }
  if (cat.includes('seafood') || cat.includes('pasta') || cat.includes('side')) {
    return 20;
  }
  if (cat.includes('chicken') || cat.includes('pork') || cat.includes('vegetarian')) {
    return 25;
  }
  if (cat.includes('beef') || cat.includes('lamb') || cat.includes('goat')) {
    return 40;
  }
  return Math.min(45, Math.max(15, steps.length * 5));
}

function estimateNutrition(category: string, ingredients: any[]): NutritionInfo {
  const cat = (category || '').toLowerCase();
  let baseCal = 420;
  let baseProtein = 22;
  let baseCarbs = 45;
  let baseFat = 14;

  if (cat.includes('vegetarian')) {
    baseCal = 340;
    baseProtein = 14;
    baseCarbs = 48;
    baseFat = 9;
  } else if (cat.includes('chicken') || cat.includes('beef') || cat.includes('meat')) {
    baseCal = 490;
    baseProtein = 38;
    baseCarbs = 32;
    baseFat = 18;
  } else if (cat.includes('seafood')) {
    baseCal = 380;
    baseProtein = 32;
    baseCarbs = 28;
    baseFat = 11;
  }

  return {
    calories: baseCal,
    protein: baseProtein,
    carbs: baseCarbs,
    fat: baseFat,
    fiber: 4,
  };
}

function getMealEmoji(category: string): string {
  const cat = (category || '').toLowerCase();
  if (cat.includes('chicken')) return '🍗';
  if (cat.includes('beef') || cat.includes('meat')) return '🥩';
  if (cat.includes('seafood')) return '🐟';
  if (cat.includes('pasta')) return '🍝';
  if (cat.includes('vegetarian')) return '🥗';
  if (cat.includes('breakfast')) return '🍳';
  if (cat.includes('dessert')) return '🍰';
  if (cat.includes('soup')) return '🍲';
  return '🍽️';
}

function getIngredientEmoji(name: string): string {
  const n = name.toLowerCase();
  if (n.includes('egg')) return '🥚';
  if (n.includes('potato')) return '🥔';
  if (n.includes('onion')) return '🧅';
  if (n.includes('garlic')) return '🧄';
  if (n.includes('tomato')) return '🍅';
  if (n.includes('chicken')) return '🍗';
  if (n.includes('cheese')) return '🧀';
  if (n.includes('butter')) return '🧈';
  if (n.includes('rice')) return '🍚';
  if (n.includes('pasta') || n.includes('noodle')) return '🍝';
  if (n.includes('oil')) return '🫒';
  if (n.includes('milk') || n.includes('cream')) return '🥛';
  if (n.includes('chili') || n.includes('pepper')) return '🌶️';
  if (n.includes('bread')) return '🍞';
  if (n.includes('spinach') || n.includes('herb')) return '🥬';
  if (n.includes('lemon') || n.includes('lime')) return '🍋';
  return '🥄';
}

function isMeatIngredient(name: string): boolean {
  const n = name.toLowerCase();
  return (
    n.includes('chicken') ||
    n.includes('beef') ||
    n.includes('pork') ||
    n.includes('lamb') ||
    n.includes('bacon') ||
    n.includes('turkey') ||
    n.includes('fish') ||
    n.includes('salmon') ||
    n.includes('tuna') ||
    n.includes('prawn') ||
    n.includes('shrimp')
  );
}

function isAnimalProduct(name: string): boolean {
  const n = name.toLowerCase();
  return (
    isMeatIngredient(name) ||
    n.includes('egg') ||
    n.includes('cheese') ||
    n.includes('milk') ||
    n.includes('butter') ||
    n.includes('cream') ||
    n.includes('yogurt') ||
    n.includes('honey')
  );
}

// ── Allergen Safety System ──────────────────────────────────────────────────
export function checkIngredientAllergyConflict(ingredientName: string, allergies: string[]): string | null {
  if (!allergies || allergies.length === 0) return null;
  const ing = ingredientName.toLowerCase();
  for (const rawAllergy of allergies) {
    const allergy = rawAllergy.toLowerCase().trim();
    if (!allergy) continue;
    if (
      (allergy.includes('dairy') && (ing.includes('milk') || ing.includes('cheese') || ing.includes('butter') || ing.includes('cream') || ing.includes('yogurt') || ing.includes('paneer') || ing.includes('ghee'))) ||
      (allergy.includes('egg') && ing.includes('egg')) ||
      (allergy.includes('peanut') && ing.includes('peanut')) ||
      (allergy.includes('nut') && (ing.includes('nut') || ing.includes('almond') || ing.includes('cashew') || ing.includes('walnut') || ing.includes('pistachio'))) ||
      (allergy.includes('soy') && (ing.includes('soy') || ing.includes('tofu') || ing.includes('edamame'))) ||
      ((allergy.includes('wheat') || allergy.includes('gluten')) && (ing.includes('wheat') || ing.includes('flour') || ing.includes('pasta') || ing.includes('bread') || ing.includes('noodle'))) ||
      ((allergy.includes('fish') || allergy.includes('seafood')) && (ing.includes('fish') || ing.includes('salmon') || ing.includes('shrimp') || ing.includes('prawn') || ing.includes('tuna') || ing.includes('crab'))) ||
      ing.includes(allergy)
    ) {
      return rawAllergy;
    }
  }
  return null;
}

export function hasAllergenConflict(recipe: Recipe, allergies: string[]): boolean {
  if (!allergies || allergies.length === 0) return false;
  return recipe.ingredients.some((ing) => checkIngredientAllergyConflict(ing.name, allergies) !== null);
}

// ── Direct Food Search Service ──────────────────────────────────────────────
export async function searchRecipesByFoodName(
  query: string,
  preferences?: Preferences,
  userProfile?: UserProfile
): Promise<Recipe[]> {
  const cleanQ = query.trim().toLowerCase();
  const allAllergies = Array.from(
    new Set([...(preferences?.allergies || []), ...(userProfile?.allergies || [])])
  );
  const disliked = Array.from(
    new Set([...(preferences?.disliked || []), ...(userProfile?.dislikedFoods || [])])
  ).map((d) => d.toLowerCase());

  const { RECIPES } = await import('../data/mockData');
  let candidates: Recipe[] = [...RECIPES];

  // 1. Direct query matching
  if (cleanQ) {
    const matches = candidates.filter((r) => {
      const nameMatch = r.name.toLowerCase().includes(cleanQ);
      const cuisineMatch = r.cuisine.toLowerCase().includes(cleanQ);
      const tagMatch = r.tags.some((t) => t.toLowerCase().includes(cleanQ));
      const categoryMatch = (r.category || '').toLowerCase().includes(cleanQ);
      const ingMatch = r.ingredients.some((i) => i.name.toLowerCase().includes(cleanQ));
      return nameMatch || cuisineMatch || tagMatch || categoryMatch || ingMatch;
    });

    if (matches.length > 0) {
      candidates = matches;
    } else {
      // Fetch dynamic results from TheMealDB if no local direct match
      try {
        const response = await fetch(`${THEMEALDB_BASE}/search.php?s=${encodeURIComponent(cleanQ)}`);
        if (response.ok) {
          const data = await response.json();
          if (data?.meals) {
            const fetched = data.meals.map((m: any) => convertTheMealDBToRecipe(m, [cleanQ]));
            // If the name search returned multiple relevant meals, prefer them.
            if (fetched.length > 1) {
              candidates = fetched;
            } else {
              // If name search returned 0 or 1 result, try an ingredient-based search
              // which often yields multiple relevant dishes for single-word queries.
              const byIngredient = await searchRecipesByIngredients([cleanQ], preferences);
              if (byIngredient && byIngredient.length > 0) {
                candidates = byIngredient;
              } else {
                candidates = fetched;
              }
            }
          }
        }
      } catch (err) {
        console.warn('TheMealDB direct food search fallback error:', err);
      }
    }
  }

  // 2. HARD ALLERGY SAFETY EXCLUSIONS (Never display allergen-conflicting recipes as safe)
  if (allAllergies.length > 0) {
    candidates = candidates.filter((r) => !hasAllergenConflict(r, allAllergies));
  }

  // 3. Disliked food exclusions
  if (disliked.length > 0) {
    candidates = candidates.filter((r) =>
      !r.ingredients.some((i) => disliked.some((d) => i.name.toLowerCase().includes(d)))
    );
  }

  // 4. Dietary Filtering
  const diet = preferences?.diet || userProfile?.dietaryType;
  if (diet) {
    if (diet === 'Vegetarian') {
      candidates = candidates.filter((r) => !r.ingredients.some((i) => isMeatIngredient(i.name)));
    } else if (diet === 'Vegan') {
      candidates = candidates.filter((r) => !r.ingredients.some((i) => isAnimalProduct(i.name)));
    }
  }

  // 5. Ranking (Prefer exact name matches, high match scores, and user favorite cuisines)
  const favCuisines = (userProfile?.favouriteCuisines || []).map((c: string) => c.toLowerCase());
  return candidates.sort((a, b) => {
    const aExact = a.name.toLowerCase().includes(cleanQ) ? 20 : 0;
    const bExact = b.name.toLowerCase().includes(cleanQ) ? 20 : 0;
    const aFav = favCuisines.includes(a.cuisine.toLowerCase()) ? 10 : 0;
    const bFav = favCuisines.includes(b.cuisine.toLowerCase()) ? 10 : 0;
    return bExact + bFav + b.matchScore - (aExact + aFav + a.matchScore);
  });
}

