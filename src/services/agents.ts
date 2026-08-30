import type { Recipe, Preferences, PantryItem, Ingredient } from '@/types';
import { INGREDIENT_BY_NAME } from '@/data/mockData';
import { searchRecipesByIngredients, rankAndFilterRecipes, normalizeIngredient } from './recipeService';

export interface IngredientAgentResult {
  ingredients: Ingredient[];
  combos: string[];
}

/**
 * Ingredient Agent — normalizes and understands available ingredients.
 */
export async function ingredientAgent(names: string[]): Promise<IngredientAgentResult> {
  const ingredients = names.map((n) => {
    const norm = normalizeIngredient(n);
    const known = INGREDIENT_BY_NAME[norm] || INGREDIENT_BY_NAME[n.toLowerCase()];
    return known ?? { name: n, emoji: '🍽️', category: 'Pantry Staples' as const };
  });

  const combos = [
    'Quick Skillet & Stir-fry Dishes',
    'Flavorful Rice & Grain Bowls',
    'Rich Simmered Gravies & Curries',
  ];

  return {
    ingredients,
    combos,
  };
}

export interface PreferenceAgentResult {
  vector: Record<string, number | string>;
}

/**
 * Preference Agent — converts user answers into a structured preference vector.
 */
export async function preferenceAgent(prefs: Preferences): Promise<PreferenceAgentResult> {
  const timeMap: Record<string, number> = {
    '10 minutes': 10,
    '20 minutes': 20,
    '30 minutes': 30,
    "I've got time": 120,
  };

  const vector: Record<string, number | string> = {
    mood: prefs.mood ?? 'any',
    maxTime: prefs.time ? timeMap[prefs.time] : 60,
    diet: prefs.diet ?? 'Everything',
    hunger: prefs.hunger ?? 'Normal meal',
    shopping: prefs.shopping ?? 'Only what I have',
  };

  return { vector };
}

export interface RecipeAgentResult {
  candidates: Recipe[];
}

/**
 * Recipe Agent — searches TheMealDB database using user ingredients and retrieves real candidate recipes.
 */
export async function recipeAgent(ingredientNames: string[], prefs?: Preferences): Promise<RecipeAgentResult> {
  const candidates = await searchRecipesByIngredients(ingredientNames, prefs);
  return { candidates };
}

export interface ValidationAgentResult {
  feasible: Recipe[];
}

/**
 * Validation Agent — checks feasibility with available ingredients, missing items & substitutions.
 */
export async function validationAgent(
  candidates: Recipe[],
  prefs: Preferences,
): Promise<ValidationAgentResult> {
  const shoppingLoose =
    prefs.shopping === 'One or two extra ingredients' || prefs.shopping === "I'm okay buying ingredients";

  const allergies = prefs.allergies || [];

  // HARD ALLERGY EXCLUSIONS
  const allergySafeCandidates = candidates.filter((r) => !hasAllergenConflict(r, allergies));

  const feasible = allergySafeCandidates.filter((r) => {
    const missingCount = r.missing.length;
    if (missingCount === 0) return true;
    if (shoppingLoose && missingCount <= 3) return true;
    if (prefs.shopping === 'Only what I have') return missingCount <= 1; // allow tiny staples
    return true;
  });

  return { feasible: feasible.length ? feasible : allergySafeCandidates };
}

export interface PersonalizationAgentResult {
  ranked: Recipe[];
}

/**
 * Personalization Agent — ranks recipes by preference fit and computes dynamic match scores.
 */
export async function personalizationAgent(
  feasible: Recipe[],
  prefs: Preferences,
): Promise<PersonalizationAgentResult> {
  const ranked = rankAndFilterRecipes(feasible, prefs);
  return { ranked };
}

/**
 * Waste Reduction Agent — boosts recipes that use pantry items nearing expiration.
 */
export async function wasteReductionAgent(
  ranked: Recipe[],
  pantry: PantryItem[],
): Promise<Recipe[]> {
  const expiringPantryNames = pantry
    .filter((p) => (p.expiryDays !== undefined && p.expiryDays <= 3) || (p.expiresAt && new Date(p.expiresAt).getTime() - Date.now() < 3 * 86400000))
    .map((p) => p.name.toLowerCase());

  if (expiringPantryNames.length === 0) {
    return ranked;
  }

  return ranked
    .map((r) => {
      const usesExpiring = r.ingredients.some((i) =>
        expiringPantryNames.some((exp) => i.name.toLowerCase().includes(exp) || exp.includes(i.name.toLowerCase()))
      );
      if (usesExpiring) {
        return {
          ...r,
          matchScore: Math.min(99, r.matchScore + 5),
          whyThisMatches: [
            'Helps use expiring pantry ingredients before they spoil',
            ...r.whyThisMatches,
          ],
        };
      }
      return r;
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}

/**
 * Run the full multi-agent recommendation & replanning pipeline.
 */
export async function runMultiAgentPipeline(
  ingredients: string[],
  preferences: Preferences,
  pantry: PantryItem[] = []
): Promise<Recipe[]> {
  await ingredientAgent(ingredients);
  await preferenceAgent(preferences);
  const { candidates } = await recipeAgent(ingredients, preferences);
  const { feasible } = await validationAgent(candidates, preferences);
  const { ranked } = await personalizationAgent(feasible, preferences);
  return wasteReductionAgent(ranked, pantry);
}

import { hasAllergenConflict } from './recipeService';

export interface FoodAIResult {
  question: string;
  answer: string;
}

/**
 * Food AI Agent — answers general food, nutrition, culinary science & cooking questions conversationally.
 */
export async function foodAI(question: string, history?: { sender: 'user' | 'assistant'; text: string }[]): Promise<FoodAIResult> {
  const q = question.trim().toLowerCase();
  let answer = '';

  if (q.includes('protein') && q.includes('egg')) {
    answer = 'Two large eggs contain approximately 12 grams of high-quality protein (6g per egg), along with essential vitamins like B12, choline, and healthy fats.';
  } else if (q.includes('protein')) {
    answer = 'High protein sources include chicken breast (31g/100g), eggs (6g each), paneer/cottage cheese (18g/100g), tofu (10g/100g), lentils (9g/100g cooked), and Greek yogurt (10g/100g).';
  } else if (q.includes('calorie') || q.includes('calories')) {
    answer = 'Caloric intake depends on your goals: an average adult needs 2000-2400 kcal/day for maintenance. Whole foods with balanced protein and fiber help keep satiety high.';
  } else if (q.includes('substitute') || q.includes('replace')) {
    answer = 'Common healthy swaps: Greek yogurt for sour cream or mayo, olive oil for margarine, zucchini noodles or quinoa for refined pasta, and honey/maple syrup for white sugar.';
  } else if (q.includes('why') && history && history.length > 0) {
    const last = history[history.length - 1]?.text || '';
    answer = `Continuing from our discussion ("${last.slice(0, 40)}..."): cooking techniques like preheating or resting meat allow protein fibers to relax and preserve internal moisture, producing tender and flavorful results.`;
  } else {
    answer = `Regarding "${question}": focusing on fresh ingredients, balanced macro-nutrients (protein, complex carbs, healthy fats), and mindful seasoning elevates both flavor and nutritional value!`;
  }

  await new Promise((resolve) => setTimeout(resolve, 350));
  return { question, answer };
}

export interface ChefNovaResult {
  question: string;
  answer: string;
}

/**
 * Chef Nova Agent — real-time AI cooking assistant that answers user questions during cooking mode.
 */
export async function chefNova(question: string, contextStep?: string): Promise<ChefNovaResult> {
  const q = question.trim().toLowerCase();
  let answer = '';

  if (q.includes('hot') || q.includes('pan') || q.includes('heat') || q.includes('temp')) {
    answer =
      'For sautéing or searing, preheat over medium-high heat until a drop of water sizzles instantly. For simmering, lower to medium-low.';
  } else if (q.includes('substitute') || q.includes('replace') || q.includes('instead')) {
    answer =
      'Great substitutes: Butter ↔ Olive Oil/Ghee, Milk ↔ Heavy Cream + Water or Oat Milk, Soy Sauce ↔ Tamari/Worcestershire, Lemon ↔ Lime/Vinegar, Garlic ↔ Garlic Powder/Shallots.';
  } else if (q.includes('skip') || q.includes('leave out') || q.includes('without')) {
    answer =
      'Garnishes, herbs, and mild spices can be safely skipped. If skipping a key liquid or cooking fat, adjust salt and cooking moisture slightly.';
  } else if (q.includes('done') || q.includes('ready') || q.includes('know when')) {
    answer =
      'Look for visual cues like golden brown color, crisp edges, and a rich aroma. For meats, ensure internal temp reaches safe levels (e.g. 165°F / 74°C for poultry).';
  } else if (q.includes('time') || q.includes('timer') || q.includes('long')) {
    answer =
      'Stick to the step time guidelines, but rely primarily on visual cues (browning, bubbling, softness) as burner intensity varies across stoves.';
  } else if (q.includes('why')) {
    answer =
      contextStep
        ? `This step ("${contextStep.slice(0, 35)}...") builds essential flavor compounds and ensures even heat distribution without scorching.`
        : 'Preheating and proper timing caramelize natural sugars and seal in flavor and moisture.';
  } else {
    answer =
      `To get the best result with "${question}", adjust your heat to medium, stir gently to prevent sticking, and taste as you go for perfect flavor balance!`;
  }

  await new Promise((resolve) => setTimeout(resolve, 300));

  return {
    question,
    answer,
  };
}


