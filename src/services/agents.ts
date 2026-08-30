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
import { RECIPES } from '@/data/mockData';

export interface FoodAIResult {
  question: string;
  answer: string;
}

/**
 * Food AI Agent — answers general food, nutrition, culinary science & cooking questions conversationally.
 */
export async function foodAI(question: string, history?: { sender: 'user' | 'assistant'; text: string }[]): Promise<FoodAIResult> {
  const raw = question.trim();
  const q = raw.toLowerCase();

  // Lightweight intent detection
  const isRecipe = /\b(how do i|how to|how do you|how|make|recipe|cook|steps|ingredients)\b/.test(q);
  const isNutrition = /\b(calorie|calories|protein|fat|carb|carbohydrate|kcal|nutrition)\b/.test(q);
  const isSubstitute = /\b(substitute|replace|instead of|swap)\b/.test(q);
  const isRecommend = /\b(suggest|recommend|what should i|ideas|healthy options|suggest a)\b/.test(q);

  let answer = '';

  // 1) Recipe intent: try to find local recipe matches and return structured ingredients + steps
  if (isRecipe) {
    // Try exact or partial matches in local RECIPES
    const candidates = RECIPES.filter((r) => {
      const name = r.name.toLowerCase();
      return name.includes(q) || r.tags.some((t) => t.toLowerCase().includes(q)) || r.cuisine.toLowerCase().includes(q);
    });

    // If none found, try matching by key noun (e.g., 'biryani' in 'how do i make chicken biryani')
    let final = candidates;
    if (final.length === 0) {
      const nounMatch = raw.match(/([a-zA-Z ]{3,})$/);
      if (nounMatch) {
        const noun = nounMatch[1].trim().toLowerCase();
        final = RECIPES.filter((r) => r.name.toLowerCase().includes(noun) || r.tags.some((t) => t.toLowerCase().includes(noun)));
      }
    }

    if (final.length > 0) {
      const pick = final[0];
      // Build a clear recipe response
      const ingredientsList = pick.ingredients.map((i) => `- ${i.emoji || ''} ${i.name}${i.amount ? ` — ${i.amount}` : ''}`);
      const stepsList = pick.steps.map((s, idx) => `${idx + 1}. ${s.title}: ${s.instruction}`);
      answer = `Recipe: ${pick.name}\n\nIngredients:\n${ingredientsList.join('\n')}\n\nTime: ${pick.timeMinutes || 'N/A'} minutes • Servings: ${pick.servings || 'N/A'}\n\nSteps:\n${stepsList.join('\n\n')}`;
    } else {
      // Generic structured recipe guidance when no local recipe is found
      answer = `Here's a simple plan to make ${raw.replace(/\?$/, '')}:\n1) Prepare and measure ingredients (protein, aromatics, starch).\n2) Sear/brown main proteins or aromatics.\n3) Add liquids/spices and simmer as required.\n4) Combine with starches and finish with seasoning and garnish.\nIf you'd like, provide the main ingredient and I can give a step-by-step recipe.`;
    }

    await new Promise((resolve) => setTimeout(resolve, 300));
    return { question: raw, answer };
  }

  // 2) Nutrition intent
  if (isNutrition) {
    // Try some quick lookups for common items
    const lookup: Record<string, string> = {
      avocado: 'One medium avocado (~150g) contains roughly 240 kcal, 3g protein, 12g carbs, and 22g fat (mostly healthy monounsaturated fats).',
      egg: 'One large egg contains ~70 kcal, 6g protein, 5g fat, and important micronutrients like choline and B12.',
      chicken: '100g cooked chicken breast has ~165 kcal and ~31g protein.',
      banana: 'One medium banana (~118g) has ~105 kcal and ~1.3g protein.',
    };
    for (const k of Object.keys(lookup)) {
      if (q.includes(k)) {
        answer = lookup[k];
        await new Promise((resolve) => setTimeout(resolve, 200));
        return { question: raw, answer };
      }
    }

    answer = 'Caloric and macronutrient values vary by portion size and preparation. Give me a specific food and portion and I can estimate calories and macronutrients.';
    await new Promise((resolve) => setTimeout(resolve, 200));
    return { question: raw, answer };
  }

  // 3) Substitution intent
  if (isSubstitute) {
    // Lightweight substitution suggestions
    const subs: Record<string, string[]> = {
      egg: ['Applesauce (1/4 cup per egg) — good for cakes', 'Flaxseed meal + water (1 tbsp flax + 3 tbsp water)'],
      butter: ['Olive oil', 'Coconut oil', 'Ghee'],
      milk: ['Almond milk', 'Oat milk', 'Soy milk'],
    };
    for (const k of Object.keys(subs)) {
      if (q.includes(k)) {
        answer = `Substitutes for ${k}: ${subs[k].join(', ')}.`;
        await new Promise((resolve) => setTimeout(resolve, 200));
        return { question: raw, answer };
      }
    }

    answer = 'Tell me the ingredient you want to replace and I can suggest practical substitutes and how they affect texture and flavor.';
    await new Promise((resolve) => setTimeout(resolve, 200));
    return { question: raw, answer };
  }

  // 4) Recommendation intent
  if (isRecommend) {
    // If user asks for healthy suggestions, prefer recipes tagged 'Healthy'
    const healthy = RECIPES.filter((r) => (r.tags || []).some((t) => t.toLowerCase().includes('healthy')));
    const top = healthy.length ? healthy.slice(0, 4) : RECIPES.slice(0, 4);
    answer = `Here are some suggestions:\n${top.map((t) => `- ${t.name} (${t.timeMinutes} min)`).join('\n')}`;
    await new Promise((resolve) => setTimeout(resolve, 200));
    return { question: raw, answer };
  }

  // 5) Fallback: try simple keyword-based answers (more specific than previous generic fallback)
  if (q.includes('protein')) {
    answer = 'Good vegetarian protein sources: lentils, chickpeas, paneer, tofu, Greek yogurt, tempeh, and edamame.';
  } else if (q.includes('calorie') || q.includes('calories')) {
    answer = 'Give me a specific food item and portion and I can estimate calories and macronutrients.';
  } else if (q.includes('why') && history && history.length > 0) {
    const last = history[history.length - 1]?.text || '';
    answer = `Continuing from our discussion ("${last.slice(0, 40)}..."): cooking techniques like preheating or resting meat allow protein fibers to relax and preserve internal moisture.`;
  } else {
    answer = `Regarding "${raw}": focus on clear goals (what you want to make or learn) and I can provide a targeted answer — e.g., a recipe, nutrition facts, or substitution suggestions.`;
  }

  await new Promise((resolve) => setTimeout(resolve, 200));
  return { question: raw, answer };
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


