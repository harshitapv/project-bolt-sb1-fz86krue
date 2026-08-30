export type IngredientCategory =
  | 'Vegetables'
  | 'Meat'
  | 'Dairy & Eggs'
  | 'Grains'
  | 'Pantry Staples'
  | 'Spices'
  | 'Fruits'
  | 'Sauces'
  | 'Plant Protein'
  | 'Supplements';

export interface Ingredient {
  id?: string;
  name: string;
  emoji: string;
  category: IngredientCategory;
}

export interface PantryItem {
  id: string;
  name: string;
  emoji: string;
  quantity: number | string;
  unit: string;
  expiresAt?: string | null;
  expiryDays?: number;
  expiryLabel?: string;
  dateAdded?: string;
  category?: IngredientCategory;
}

export interface DetectedIngredient {
  name: string;
  emoji: string;
  confidence: number;
  selected: boolean;
}

export type Mood = 'Comfort food' | 'Something healthy' | 'Something spicy' | 'Something fun' | 'Surprise me';
export type TimeLimit = '10 minutes' | '20 minutes' | '30 minutes' | "I've got time";
export type DietPref = 'Everything' | 'Vegetarian' | 'Vegan' | 'High Protein' | 'Light Meal' | 'Keto' | 'Pescatarian';
export type Hunger = 'Light snack' | 'Normal meal' | 'Very hungry';
export type ShoppingTolerance = 'Only what I have' | 'One or two extra ingredients' | "I'm okay buying ingredients";

export interface UserProfile {
  allergies: string[];
  healthIssues: string;
  dietaryType: string;
  favouriteCuisines: string[];
  dislikedFoods: string[];
  defaultServings: number;
  cookingSkill: 'beginner' | 'intermediate' | 'advanced';
  maxPrepTime: number;
}

export interface Preferences {
  mood: Mood | null;
  time: TimeLimit | null;
  diet: DietPref | null;
  hunger: Hunger | null;
  shopping: ShoppingTolerance | null;
  allergies?: string[];
  disliked?: string[];
  servings?: number;
}

export interface RecipeIngredient {
  name: string;
  amount?: string;
  emoji: string;
  have: boolean;
  optional?: boolean;
  notes?: string;
}

export interface AgentInfo {
  id: string;
  name: string;
  icon: string;
  purpose: string;
  exampleInput: string;
  exampleOutput: string;
}

export interface RecipeStep {
  stepNumber?: number;
  title: string;
  instruction: string;
  estimatedMinutes?: number;
  tip?: string;
}

export interface NutritionInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
}

export interface Substitution {
  from: string;
  to: string;
  reason?: string;
}

export interface Recipe {
  id: string;
  name: string;
  emoji: string;
  image: string;
  matchScore: number;
  cuisine: string;
  category?: string;
  mealType: string;
  timeMinutes: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  costEstimate: number;
  servings: string;
  tags: string[];
  shortDescription: string;
  whyThisMatches: string[];
  ingredients: RecipeIngredient[];
  missing: string[];
  optionalIngredients?: string[];
  substitutions: Substitution[];
  steps: RecipeStep[];
  nutrition?: NutritionInfo;
  sourceUrl?: string;
  spicy?: boolean;
  healthy?: boolean;
  budget?: boolean;
  quick?: boolean;
}

export type MealCategory = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface LoggedMealItem {
  id: string;
  name: string;
  emoji: string;
  mealCategory: MealCategory;
  servings: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  loggedAt: string;
  sourceType?: 'recipe' | 'ingredient' | 'custom';
  recipeId?: string;
}

export interface DailyNutritionTarget {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  waterLiters: number;
}

export interface FoodCalorieItem {
  id: string;
  name: string;
  emoji: string;
  category: string;
  servingSize: string;
  servingWeightG: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  gymBenefit?: string;
  tags: string[];
}

export interface ReelInstructionStep {
  stepNumber: number;
  title: string;
  instruction: string;
  duration?: string;
  tip?: string;
  warning?: string;
}

export interface ReelIngredientItem {
  name: string;
  amount: string;
  pantrySub?: string;
}

export interface TrendingReel {
  id: string;
  title: string;
  description: string;
  platform: 'instagram' | 'facebook';
  creatorName: string;
  creatorHandle: string;
  creatorAvatar: string;
  reelUrl: string;
  embedUrl?: string;
  viewsCount: string;
  likesCount: string;
  sharesCount: string;
  thumbnail: string;
  viralAudio: string;
  trendingRank: number;
  ingredients: string[];
  ingredientItems?: ReelIngredientItem[];
  matchedIngredients?: string[];
  prepTime: string;
  cookTime?: string;
  servings?: number;
  calories: number;
  protein: number;
  carbs?: number;
  fat?: number;
  difficulty: 'Easy' | 'Medium' | 'Quick Hack';
  tags: string[];
  equipment?: string[];
  chefSecret?: string;
  steps?: ReelInstructionStep[];
}

export type ThemeMode = 'light' | 'dark';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  category: 'Nutrition' | 'Cooking Technique' | 'Culinary Trivia' | 'Ingredient Science';
}

export interface ChatMessage {
  sender: 'user' | 'assistant';
  text: string;
  timestamp?: string;
}

