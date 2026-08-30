import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type {
  Preferences,
  Recipe,
  PantryItem,
  DetectedIngredient,
  LoggedMealItem,
  DailyNutritionTarget,
  TrendingReel,
  UserProfile,
} from '@/types';
import { DEFAULT_PANTRY, DETECTED_FRIDGE } from '@/data/mockData';

interface AppState {
  // Theme
  theme: 'light' | 'dark';
  toggleTheme: () => void;

  // Ingredients
  selectedIngredients: string[];
  setSelectedIngredients: (v: string[]) => void;
  addIngredient: (name: string) => void;
  removeIngredient: (name: string) => void;
  clearIngredients: () => void;

  // Fridge Computer Vision
  detected: DetectedIngredient[];
  setDetected: (v: DetectedIngredient[]) => void;

  // Preferences & Questionnaire Profile
  preferences: Preferences;
  setPreferences: (updater: (p: Preferences) => Preferences) => void;
  resetPreferences: () => void;

  userProfile: UserProfile;
  setUserProfile: (p: Partial<UserProfile>) => void;

  // Recipes
  recipes: Recipe[];
  setRecipes: (v: Recipe[]) => void;

  savedRecipes: Recipe[];
  toggleSaved: (recipe: Recipe) => void;
  isSaved: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
  favorites: string[];

  // Pantry
  pantry: PantryItem[];
  setPantry: (v: PantryItem[]) => void;
  addPantryItem: (item: PantryItem) => void;
  updatePantryItem: (id: string, patch: Partial<PantryItem>) => void;
  deletePantryItem: (id: string) => void;
  markUsed: (id: string) => void;

  // Active Cook Step
  currentCookStep: number;
  setCurrentCookStep: (n: number) => void;

  // Nutrition & Tracker State
  loggedMeals: LoggedMealItem[];
  dailyTarget: DailyNutritionTarget;
  setDailyTarget: (target: DailyNutritionTarget) => void;
  addLoggedMeal: (meal: Omit<LoggedMealItem, 'id' | 'loggedAt'> & { id?: string; loggedAt?: string }) => void;
  removeLoggedMeal: (id: string) => void;
  clearLoggedMeals: () => void;

  waterLiters: number;
  addWater: (liters: number) => void;
  resetWater: () => void;

  // Viral Trends Reel Modal
  activeReelModal: TrendingReel | null;
  setActiveReelModal: (reel: TrendingReel | null) => void;
}

const defaultUserProfile: UserProfile = {
  allergies: [],
  healthIssues: '',
  dietaryType: 'Omnivore',
  favouriteCuisines: ['Italian', 'Indian', 'Mexican'],
  dislikedFoods: [],
  defaultServings: 2,
  cookingSkill: 'beginner',
  maxPrepTime: 30,
};

const emptyPrefs: Preferences = {
  mood: null,
  time: null,
  diet: null,
  hunger: null,
  shopping: null,
  allergies: [],
  disliked: [],
  servings: 2,
};

const defaultDailyTarget: DailyNutritionTarget = {
  calories: 2200,
  protein: 140,
  carbs: 230,
  fat: 65,
  waterLiters: 3.0,
};

const Ctx = createContext<AppState | null>(null);

function getInitialStorage<T>(key: string, oldKey: string, fallback: T): T {
  try {
    const val = localStorage.getItem(key) || localStorage.getItem(oldKey);
    return val ? JSON.parse(val) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const stored = localStorage.getItem('chefmate_theme');
      if (stored === 'light' || stored === 'dark') return stored;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('chefmate_theme', theme);
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch {}
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const [selectedIngredients, setSelected] = useState<string[]>([]);
  const [detected, setDetected] = useState<DetectedIngredient[]>(DETECTED_FRIDGE);

  const [preferences, setPrefs] = useState<Preferences>(() =>
    getInitialStorage('chefmate_prefs', 'pantrychef_prefs', emptyPrefs)
  );

  const [userProfile, setProfileState] = useState<UserProfile>(() =>
    getInitialStorage('chefmate_profile', 'pantrychef_profile', defaultUserProfile)
  );

  const [recipes, setRecipes] = useState<Recipe[]>([]);

  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>(() =>
    getInitialStorage('chefmate_saved', 'pantrychef_saved', [])
  );

  const [favorites, setFavorites] = useState<string[]>(() =>
    getInitialStorage('chefmate_favorites', 'pantrychef_favorites', [])
  );

  const [pantry, setPantry] = useState<PantryItem[]>(() =>
    getInitialStorage('chefmate_pantry', 'pantrychef_pantry', DEFAULT_PANTRY)
  );

  const [currentCookStep, setCookStep] = useState(0);

  const [loggedMeals, setLoggedMeals] = useState<LoggedMealItem[]>(() =>
    getInitialStorage('chefmate_logged_meals', 'pantrychef_logged_meals', [
      {
        id: 'meal_1',
        name: 'Boiled Eggs & Toast',
        emoji: '🥚',
        mealCategory: 'breakfast',
        servings: 1,
        calories: 290,
        protein: 18,
        carbs: 24,
        fat: 12,
        loggedAt: '08:30 AM',
        sourceType: 'custom',
      },
    ])
  );

  const [dailyTarget, setTargetState] = useState<DailyNutritionTarget>(() =>
    getInitialStorage('chefmate_daily_target', 'pantrychef_daily_target', defaultDailyTarget)
  );

  const [waterLiters, setWater] = useState<number>(() => {
    try {
      const stored = localStorage.getItem('chefmate_water') || localStorage.getItem('pantrychef_water');
      return stored ? parseFloat(stored) : 1.25;
    } catch {
      return 1.25;
    }
  });

  const [activeReelModal, setActiveReelModal] = useState<TrendingReel | null>(null);

  // Persist key state changes
  useEffect(() => {
    try {
      localStorage.setItem('chefmate_profile', JSON.stringify(userProfile));
    } catch {}
  }, [userProfile]);

  useEffect(() => {
    try {
      localStorage.setItem('chefmate_prefs', JSON.stringify(preferences));
    } catch {}
  }, [preferences]);

  useEffect(() => {
    try {
      localStorage.setItem('chefmate_saved', JSON.stringify(savedRecipes));
    } catch {}
  }, [savedRecipes]);

  useEffect(() => {
    try {
      localStorage.setItem('chefmate_favorites', JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem('chefmate_pantry', JSON.stringify(pantry));
    } catch {}
  }, [pantry]);

  useEffect(() => {
    try {
      localStorage.setItem('chefmate_logged_meals', JSON.stringify(loggedMeals));
    } catch {}
  }, [loggedMeals]);

  useEffect(() => {
    try {
      localStorage.setItem('chefmate_daily_target', JSON.stringify(dailyTarget));
    } catch {}
  }, [dailyTarget]);

  useEffect(() => {
    try {
      localStorage.setItem('chefmate_water', waterLiters.toString());
    } catch {}
  }, [waterLiters]);


  // Actions
  const addIngredient = useCallback((name: string) => {
    const clean = name.trim();
    if (!clean) return;
    setSelected((prev) => (prev.some((p) => p.toLowerCase() === clean.toLowerCase()) ? prev : [...prev, clean]));
  }, []);

  const removeIngredient = useCallback((name: string) => {
    setSelected((prev) => prev.filter((p) => p.toLowerCase() !== name.toLowerCase()));
  }, []);

  const clearIngredients = useCallback(() => setSelected([]), []);

  const setPreferences = useCallback((updater: (p: Preferences) => Preferences) => {
    setPrefs((prev) => updater(prev));
  }, []);

  const resetPreferences = useCallback(() => setPrefs(emptyPrefs), []);

  const setUserProfile = useCallback((patch: Partial<UserProfile>) => {
    setProfileState((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleSaved = useCallback((recipe: Recipe) => {
    setSavedRecipes((prev) =>
      prev.some((r) => r.id === recipe.id) ? prev.filter((r) => r.id !== recipe.id) : [...prev, recipe],
    );
  }, []);

  const isSaved = useCallback((id: string) => savedRecipes.some((r) => r.id === id), [savedRecipes]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
  }, []);

  const addPantryItem = useCallback((item: PantryItem) => {
    setPantry((prev) => [...prev, item]);
  }, []);

  const updatePantryItem = useCallback((id: string, patch: Partial<PantryItem>) => {
    setPantry((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, []);

  const deletePantryItem = useCallback((id: string) => {
    setPantry((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const markUsed = useCallback((id: string) => {
    setPantry((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const addLoggedMeal = useCallback(
    (meal: Omit<LoggedMealItem, 'id' | 'loggedAt'> & { id?: string; loggedAt?: string }) => {
      const newMeal: LoggedMealItem = {
        ...meal,
        id: meal.id || `meal_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        loggedAt: meal.loggedAt || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setLoggedMeals((prev) => [newMeal, ...prev]);
    },
    []
  );

  const removeLoggedMeal = useCallback((id: string) => {
    setLoggedMeals((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const clearLoggedMeals = useCallback(() => {
    setLoggedMeals([]);
  }, []);

  const setDailyTarget = useCallback((target: DailyNutritionTarget) => {
    setTargetState(target);
  }, []);

  const addWater = useCallback((amount: number) => {
    setWater((prev) => Math.round((prev + amount) * 100) / 100);
  }, []);

  const resetWater = useCallback(() => {
    setWater(0);
  }, []);

  const value: AppState = {
    theme,
    toggleTheme,
    selectedIngredients,
    setSelectedIngredients: setSelected,
    addIngredient,
    removeIngredient,
    clearIngredients,
    detected,
    setDetected,
    preferences,
    setPreferences,
    resetPreferences,
    userProfile,
    setUserProfile,
    recipes,
    setRecipes,
    savedRecipes,
    toggleSaved,
    isSaved,
    toggleFavorite,
    favorites,
    pantry,
    setPantry,
    addPantryItem,
    updatePantryItem,
    deletePantryItem,
    markUsed,
    currentCookStep,
    setCurrentCookStep: setCookStep,
    loggedMeals,
    dailyTarget,
    setDailyTarget,
    addLoggedMeal,
    removeLoggedMeal,
    clearLoggedMeals,
    waterLiters,
    addWater,
    resetWater,
    activeReelModal,
    setActiveReelModal,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
