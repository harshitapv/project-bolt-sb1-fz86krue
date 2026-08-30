import type { Ingredient, Recipe, AgentInfo, PantryItem } from '@/types';

export const COMMON_INGREDIENTS: Ingredient[] = [
  { name: 'Eggs', emoji: '🥚', category: 'Dairy & Eggs' },
  { name: 'Rice', emoji: '🍚', category: 'Grains' },
  { name: 'Tomato', emoji: '🍅', category: 'Vegetables' },
  { name: 'Onion', emoji: '🧅', category: 'Vegetables' },
  { name: 'Potato', emoji: '🥔', category: 'Vegetables' },
  { name: 'Chicken', emoji: '🍗', category: 'Meat' },
  { name: 'Bread', emoji: '🍞', category: 'Grains' },
  { name: 'Milk', emoji: '🥛', category: 'Dairy & Eggs' },
  { name: 'Cheese', emoji: '🧀', category: 'Dairy & Eggs' },
  { name: 'Garlic', emoji: '🧄', category: 'Vegetables' },
  { name: 'Carrot', emoji: '🥕', category: 'Vegetables' },
  { name: 'Spinach', emoji: '🥬', category: 'Vegetables' },
  { name: 'Chilli', emoji: '🌶️', category: 'Spices' },
  { name: 'Ginger', emoji: '🫚', category: 'Spices' },
  { name: 'Lemon', emoji: '🍋', category: 'Fruits' },
  { name: 'Apple', emoji: '🍎', category: 'Fruits' },
  { name: 'Flour', emoji: '🌾', category: 'Pantry Staples' },
  { name: 'Pasta', emoji: '🍝', category: 'Grains' },
  { name: 'Butter', emoji: '🧈', category: 'Dairy & Eggs' },
  { name: 'Yogurt', emoji: '🥣', category: 'Dairy & Eggs' },
];

export const INGREDIENT_BY_NAME: Record<string, Ingredient> = Object.fromEntries(
  COMMON_INGREDIENTS.map((i) => [i.name.toLowerCase(), i]),
);

export const INGREDIENT_CATEGORIES: { name: string; emoji: string }[] = [
  { name: 'Vegetables', emoji: '🥬' },
  { name: 'Meat', emoji: '🍗' },
  { name: 'Dairy & Eggs', emoji: '🥚' },
  { name: 'Grains', emoji: '🌾' },
  { name: 'Pantry Staples', emoji: '🧂' },
  { name: 'Spices', emoji: '🌶️' },
  { name: 'Fruits', emoji: '🍎' },
];

const PHOTO = {
  friedRice: 'https://images.pexels.com/photos/28503589/pexels-photo-28503589.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  curry: 'https://images.pexels.com/photos/19834446/pexels-photo-19834446.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  riceBowl: 'https://images.pexels.com/photos/10695967/pexels-photo-10695967.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  nasi: 'https://images.pexels.com/photos/37287422/pexels-photo-37287422.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  noodles: 'https://images.pexels.com/photos/38778417/pexels-photo-38778417.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  vegBowl: 'https://images.pexels.com/photos/357737/pexels-photo-357737.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
};

export const RECIPES: Recipe[] = [
  {
    id: 'spicy-egg-fried-rice',
    name: 'Spicy Egg Fried Rice',
    emoji: '🌶️',
    image: PHOTO.friedRice,
    matchScore: 94,
    cuisine: 'Asian',
    mealType: 'Dinner',
    timeMinutes: 18,
    difficulty: 'Easy',
    costEstimate: 40,
    servings: '1–2',
    tags: ['Spicy', 'Quick', 'Budget', 'Comfort'],
    shortDescription:
      'Quick, spicy and filling fried rice made almost entirely from what\u2019s already in your kitchen.',
    whyThisMatches: [
      'Uses your main ingredients',
      'Fits your 20-minute limit',
      'Matches your spicy preference',
      'Low additional cost',
    ],
    ingredients: [
      { name: 'Rice', emoji: '🍚', have: true },
      { name: 'Eggs', emoji: '🥚', have: true },
      { name: 'Onion', emoji: '🧅', have: true },
      { name: 'Tomato', emoji: '🍅', have: true },
      { name: 'Chilli', emoji: '🌶️', have: true },
      { name: 'Soy sauce', emoji: '🥢', have: false },
    ],
    missing: ['Soy sauce'],
    substitutions: [{ from: 'Soy sauce', to: 'Salt + a pinch of jaggery for umami' }],
    spicy: true,
    quick: true,
    budget: true,
    steps: [
      { title: 'Heat the pan', instruction: 'Heat a pan or wok over medium-high heat with a tablespoon of oil.', estimatedMinutes: 2 },
      { title: 'Sauté onion', instruction: 'Add chopped onion and cook until translucent and lightly golden.', estimatedMinutes: 3 },
      { title: 'Add tomato & spices', instruction: 'Add chopped tomato, chilli, salt and a splash of soy sauce. Cook until soft.', estimatedMinutes: 4 },
      { title: 'Scramble eggs', instruction: 'Push mixture aside, crack eggs into the pan and scramble until just set.', estimatedMinutes: 3 },
      { title: 'Stir-fry rice', instruction: 'Add cooked, cooled rice. Toss everything together for 3–4 minutes until heated through and lightly toasted.', estimatedMinutes: 4 },
      { title: 'Season & serve', instruction: 'Taste, adjust seasoning, top with spring onion if you have it, and serve hot.', estimatedMinutes: 2 },
    ],
  },
  {
    id: 'tomato-egg-curry',
    name: 'Tomato Egg Curry',
    emoji: '🍅',
    image: PHOTO.curry,
    matchScore: 87,
    cuisine: 'Indian',
    mealType: 'Dinner',
    timeMinutes: 25,
    difficulty: 'Easy',
    costEstimate: 55,
    servings: '2',
    tags: ['Comfort', 'Budget'],
    shortDescription:
      'A comforting, home-style curry where boiled eggs simmer in a spiced tomato-onion gravy.',
    whyThisMatches: [
      'Uses tomatoes, onion and eggs you already have',
      'Rich, comforting gravy',
      'Budget-friendly dinner',
    ],
    ingredients: [
      { name: 'Tomato', emoji: '🍅', have: true },
      { name: 'Eggs', emoji: '🥚', have: true },
      { name: 'Onion', emoji: '🧅', have: true },
      { name: 'Garlic', emoji: '🧄', have: false },
      { name: 'Ginger', emoji: '🫚', have: false },
    ],
    missing: ['Garlic', 'Ginger'],
    substitutions: [{ from: 'Garlic + ginger', to: '1 tsp ginger-garlic paste or skip entirely' }],
    budget: true,
    steps: [
      { title: 'Boil the eggs', instruction: 'Boil 4 eggs, peel and set aside.', estimatedMinutes: 8 },
      { title: 'Make the base', instruction: 'Sauté chopped onion until golden, then add tomato and cook down.', estimatedMinutes: 6 },
      { title: 'Add spices', instruction: 'Stir in turmeric, chilli powder, coriander and salt.', estimatedMinutes: 3 },
      { title: 'Simmer', instruction: 'Add a splash of water and simmer until oil separates.', estimatedMinutes: 5 },
      { title: 'Add eggs', instruction: 'Halve eggs and gently fold into the gravy.', estimatedMinutes: 2 },
      { title: 'Garnish & serve', instruction: 'Garnish with coriander and serve with rice or bread.', estimatedMinutes: 1 },
    ],
  },
  {
    id: 'masala-rice-bowl',
    name: 'Masala Rice Bowl',
    emoji: '🥘',
    image: PHOTO.riceBowl,
    matchScore: 79,
    cuisine: 'Indian',
    mealType: 'Lunch',
    timeMinutes: 22,
    difficulty: 'Easy',
    costEstimate: 35,
    servings: '1–2',
    tags: ['Quick', 'Budget', 'Healthy'],
    shortDescription:
      'A one-pan spiced rice bowl with tomato, onion and a squeeze of lemon — light and satisfying.',
    whyThisMatches: [
      'Built almost entirely from pantry staples',
      'Ready in your time window',
      'Great for using up leftover rice',
    ],
    ingredients: [
      { name: 'Rice', emoji: '🍚', have: true },
      { name: 'Tomato', emoji: '🍅', have: true },
      { name: 'Onion', emoji: '🧅', have: true },
      { name: 'Chilli', emoji: '🌶️', have: true },
      { name: 'Lemon', emoji: '🍋', have: false },
    ],
    missing: ['Lemon'],
    substitutions: [{ from: 'Lemon', to: 'A dash of vinegar or tamarind water' }],
    quick: true,
    budget: true,
    healthy: true,
    steps: [
      { title: 'Prep aromatics', instruction: 'Chop onion, tomato and chilli finely.', estimatedMinutes: 4 },
      { title: 'Temper spices', instruction: 'Heat oil, add cumin seeds and let them splutter.', estimatedMinutes: 2 },
      { title: 'Sauté base', instruction: 'Add onion, then tomato and cook until mushy.', estimatedMinutes: 6 },
      { title: 'Add rice', instruction: 'Fold in cooked rice, toss with salt and turmeric.', estimatedMinutes: 5 },
      { title: 'Finish', instruction: 'Squeeze lemon over the top, cover for 2 minutes.', estimatedMinutes: 3 },
      { title: 'Serve', instruction: 'Fluff and serve hot with yogurt if available.', estimatedMinutes: 2 },
    ],
  },
  {
    id: 'veggie-rice-noodles',
    name: 'Garlic Veggie Rice Noodles',
    emoji: '🍜',
    image: PHOTO.noodles,
    matchScore: 72,
    cuisine: 'Asian',
    mealType: 'Dinner',
    timeMinutes: 20,
    difficulty: 'Easy',
    costEstimate: 60,
    servings: '2',
    tags: ['Quick', 'Healthy'],
    shortDescription:
      'Light rice noodles tossed with tomato, onion and a savoury garlic sauce.',
    whyThisMatches: [
      'Uses your fresh vegetables',
      'Fast and light',
      'Flexible with what you have',
    ],
    ingredients: [
      { name: 'Onion', emoji: '🧅', have: true },
      { name: 'Tomato', emoji: '🍅', have: true },
      { name: 'Spinach', emoji: '🥬', have: true },
      { name: 'Garlic', emoji: '🧄', have: false },
      { name: 'Rice noodles', emoji: '🍜', have: false },
    ],
    missing: ['Garlic', 'Rice noodles'],
    substitutions: [
      { from: 'Rice noodles', to: 'Use leftover rice instead for a fried-rice style' },
    ],
    quick: true,
    healthy: true,
    steps: [
      { title: 'Soak noodles', instruction: 'Soak rice noodles in hot water per package.', estimatedMinutes: 6 },
      { title: 'Garlic base', instruction: 'Sauté chopped garlic in oil until fragrant.', estimatedMinutes: 2 },
      { title: 'Add veg', instruction: 'Add onion, tomato and spinach; stir-fry 4 minutes.', estimatedMinutes: 4 },
      { title: 'Combine', instruction: 'Drain noodles, add to pan, toss with soy sauce.', estimatedMinutes: 4 },
      { title: 'Season', instruction: 'Add chilli, salt and a pinch of sugar.', estimatedMinutes: 2 },
      { title: 'Serve', instruction: 'Plate and top with a drizzle of sesame oil if available.', estimatedMinutes: 2 },
    ],
  },
  {
    id: 'cheesy-veg-scramble',
    name: 'Cheesy Veg Scramble Toast',
    emoji: '🍳',
    image: PHOTO.nasi,
    matchScore: 68,
    cuisine: 'Continental',
    mealType: 'Breakfast',
    timeMinutes: 12,
    difficulty: 'Easy',
    costEstimate: 45,
    servings: '1',
    tags: ['Quick', 'Comfort', 'Healthy'],
    shortDescription:
      'A fluffy cheese and vegetable egg scramble served over toasted bread.',
    whyThisMatches: [
      'Uses eggs, bread and veggies you have',
      'Under 15 minutes',
      'Comforting and filling',
    ],
    ingredients: [
      { name: 'Eggs', emoji: '🥚', have: true },
      { name: 'Bread', emoji: '🍞', have: true },
      { name: 'Tomato', emoji: '🍅', have: true },
      { name: 'Onion', emoji: '🧅', have: true },
      { name: 'Cheese', emoji: '🧀', have: true },
    ],
    missing: [],
    substitutions: [],
    quick: true,
    healthy: true,
    steps: [
      { title: 'Toast bread', instruction: 'Toast 2 slices of bread until crisp.', estimatedMinutes: 3 },
      { title: 'Sauté veg', instruction: 'Cook chopped onion and tomato in butter.', estimatedMinutes: 3 },
      { title: 'Scramble', instruction: 'Add beaten eggs, scramble softly with veg.', estimatedMinutes: 4 },
      { title: 'Add cheese', instruction: 'Sprinkle cheese, let it melt through.', estimatedMinutes: 1 },
      { title: 'Plate', instruction: 'Spoon over toast, season and serve.', estimatedMinutes: 1 },
    ],
  },
  {
    id: 'spinach-rice-pilaf',
    name: 'Spinach Rice Pilaf',
    emoji: '🥬',
    image: PHOTO.vegBowl,
    matchScore: 65,
    cuisine: 'Indian',
    mealType: 'Lunch',
    timeMinutes: 30,
    difficulty: 'Medium',
    costEstimate: 50,
    servings: '2',
    tags: ['Healthy', 'Budget'],
    shortDescription:
      'Fragrant one-pot spinach rice pilaf with whole spices and a hint of lemon.',
    whyThisMatches: [
      'Uses spinach that needs to be used soon',
      'Healthy and filling',
      'Great for meal prep',
    ],
    ingredients: [
      { name: 'Rice', emoji: '🍚', have: true },
      { name: 'Spinach', emoji: '🥬', have: true },
      { name: 'Onion', emoji: '🧅', have: true },
      { name: 'Garlic', emoji: '🧄', have: false },
      { name: 'Lemon', emoji: '🍋', have: false },
    ],
    missing: ['Garlic', 'Lemon'],
    substitutions: [{ from: 'Lemon', to: 'A pinch of amchur (dry mango powder)' }],
    healthy: true,
    budget: true,
    steps: [
      { title: 'Rinse rice', instruction: 'Rinse rice and soak for 10 minutes.', estimatedMinutes: 5 },
      { title: 'Temper spices', instruction: 'Heat oil, add cumin, bay leaf, cinnamon.', estimatedMinutes: 2 },
      { title: 'Sauté aromatics', instruction: 'Add onion, garlic and spinach.', estimatedMinutes: 6 },
      { title: 'Cook rice', instruction: 'Add rice, water, salt; bring to boil then cover.', estimatedMinutes: 12 },
      { title: 'Rest', instruction: 'Off the heat, rest covered for 5 minutes.', estimatedMinutes: 3 },
      { title: 'Fluff & serve', instruction: 'Fluff with a fork, squeeze lemon and serve.', estimatedMinutes: 2 },
    ],
  },
];

export const AGENTS: AgentInfo[] = [
  {
    id: 'ingredient',
    name: 'Ingredient Agent',
    icon: '🧺',
    purpose: 'Understands available ingredients and possible combinations.',
    exampleInput: 'Eggs, Rice, Tomato, Onion, Chilli',
    exampleOutput: '5 ingredients detected. Combination viable for rice-based dishes.',
  },
  {
    id: 'preference',
    name: 'Preference Agent',
    icon: '🧭',
    purpose: 'Maps taste, dietary preferences, cooking time, budget and meal type.',
    exampleInput: 'Spicy, 20 min, Normal meal, minimal shopping',
    exampleOutput: 'Preference vector: heat=high, time≤20, effort=low, budget=low.',
  },
  {
    id: 'recipe',
    name: 'Recipe Agent',
    icon: '🍳',
    purpose: 'Generates a set of candidate recipes from the ingredient pool.',
    exampleInput: 'Eggs + Rice + Tomato + Onion + Chilli',
    exampleOutput: '6 candidate recipes: fried rice, curry, pilaf, scramble, …',
  },
  {
    id: 'validation',
    name: 'Validation Agent',
    icon: '✅',
    purpose: 'Checks whether each recipe is actually feasible with available ingredients.',
    exampleInput: 'Spicy Egg Fried Rice — needs soy sauce',
    exampleOutput: 'Feasible with 1 optional substitution. Confidence: high.',
  },
  {
    id: 'personalization',
    name: 'Personalization Agent',
    icon: '🎯',
    purpose: 'Ranks recipes according to the user\u2019s personal preferences.',
    exampleInput: '6 validated recipes + user preferences',
    exampleOutput: 'Ranked list. Top match: Spicy Egg Fried Rice (94%).',
  },
  {
    id: 'waste',
    name: 'Waste Reduction Agent',
    icon: '♻️',
    purpose: 'Prioritizes ingredients close to expiry to reduce food waste.',
    exampleInput: 'Spinach expires tomorrow',
    exampleOutput: 'Boost recipes that use spinach by +8% relevance.',
  },
];

export const DEFAULT_PANTRY: PantryItem[] = [
  { id: 'p1', name: 'Eggs', emoji: '🥚', quantity: 6, unit: 'pieces', expiresAt: daysFromNow(3) },
  { id: 'p2', name: 'Tomatoes', emoji: '🍅', quantity: 4, unit: 'pieces', expiresAt: daysFromNow(1) },
  { id: 'p3', name: 'Rice', emoji: '🍚', quantity: 2, unit: 'kg', expiresAt: daysFromNow(30) },
  { id: 'p4', name: 'Spinach', emoji: '🥬', quantity: 1, unit: 'bunch', expiresAt: daysFromNow(1) },
  { id: 'p5', name: 'Onion', emoji: '🧅', quantity: 5, unit: 'pieces', expiresAt: daysFromNow(14) },
  { id: 'p6', name: 'Potato', emoji: '🥔', quantity: 4, unit: 'pieces', expiresAt: daysFromNow(20) },
  { id: 'p7', name: 'Milk', emoji: '🥛', quantity: 1, unit: 'litre', expiresAt: daysFromNow(5) },
  { id: 'p8', name: 'Cheese', emoji: '🧀', quantity: 200, unit: 'g', expiresAt: daysFromNow(12) },
  { id: 'p9', name: 'Bread', emoji: '🍞', quantity: 1, unit: 'loaf', expiresAt: daysFromNow(4) },
  { id: 'p10', name: 'Garlic', emoji: '🧄', quantity: 1, unit: 'bulb', expiresAt: daysFromNow(21) },
  { id: 'p11', name: 'Carrot', emoji: '🥕', quantity: 4, unit: 'pieces', expiresAt: daysFromNow(10) },
  { id: 'p12', name: 'Chilli', emoji: '🌶️', quantity: 6, unit: 'pieces', expiresAt: daysFromNow(7) },
];

export const DETECTED_FRIDGE = [
  { name: 'Tomato', emoji: '🍅', confidence: 0.96, selected: true },
  { name: 'Eggs', emoji: '🥚', confidence: 0.99, selected: true },
  { name: 'Spinach', emoji: '🥬', confidence: 0.94, selected: true },
  { name: 'Milk', emoji: '🥛', confidence: 0.98, selected: true },
  { name: 'Cheese', emoji: '🧀', confidence: 0.91, selected: true },
];

export const SCANNER_STEPS = [
  'Scanning your fridge...',
  'Identifying ingredients...',
  'Checking what we can cook...',
];

export const ANALYSIS_STEPS = [
  'ChefMate is analyzing your ingredients...',
  'Checking recipe possibilities...',
  'Matching your preferences...',
  'Finding the best options...',
];

export const QUICK_MODES = [
  { icon: '⚡', title: 'Quick & Easy', desc: 'Meals under 20 minutes', tag: 'Quick' },
  { icon: '💰', title: 'Budget Friendly', desc: 'Delicious meals without overspending', tag: 'Budget' },
  { icon: '🌶️', title: 'Something Spicy', desc: 'Turn up the heat', tag: 'Spicy' },
  { icon: '🥗', title: 'Healthy', desc: 'Nutritious everyday meals', tag: 'Healthy' },
  { icon: '♻️', title: 'Use It Before It Goes Bad', desc: 'Prioritize ingredients that need to be used soon', tag: 'Waste' },
  { icon: '🎓', title: 'Student Mode', desc: 'Cheap, simple and filling', tag: 'Student' },
];

export const AI_WORKFLOW = ['Ingredients', 'Preferences', 'AI Reasoning', 'Recipe', 'Cooking Mode'];

export const HOW_STEPS = [
  { n: '01', title: 'Tell us what you have', desc: 'Add ingredients from your kitchen.' },
  { n: '02', title: 'Tell us what you want', desc: 'Answer a few quick questions.' },
  { n: '03', title: 'Start cooking', desc: 'Get a personalized recipe you can actually make.' },
];

function daysFromNow(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString();
}
