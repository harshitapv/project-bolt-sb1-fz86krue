import { ChefHat, Github, Twitter } from 'lucide-react';
import { useRouter } from '@/router/Router';

const LINKS = [
  { label: 'Food Search', to: '/search' },
  { label: 'Discover', to: '/discover' },
  { label: 'Food AI', to: '/food-ai' },
  { label: 'Gaming (Food Quiz)', to: '/gaming' },
  { label: 'Nutrition Tracker', to: '/nutrition' },
  { label: 'Viral Trends', to: '/trends' },
  { label: 'Saved Recipes', to: '/saved' },
  { label: 'Personalize Kitchen', to: '/preferences' },
];

export default function Footer() {
  const { navigate } = useRouter();
  return (
    <footer className="mt-20 border-t border-forest-100 dark:border-white/10 bg-white/60 dark:bg-forest-950/60">
      <div className="container-max section-pad py-12 grid gap-10 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid place-items-center w-9 h-9 rounded-2xl bg-forest-500 dark:bg-amber-400 text-white dark:text-forest-950 shadow-soft">
              <ChefHat className="w-5 h-5" />
            </span>
            <span className="font-display text-lg font-semibold text-forest-800 dark:text-cream-50">
              Chef Mate <span className="text-forest-500 dark:text-amber-400">AI</span>
            </span>
          </div>
          <p className="mt-3 text-sm text-forest-600 dark:text-cream-50/70 max-w-xs leading-relaxed">
            Turn what you have into what you crave. Your intelligent culinary assistant powered by hard safety allergy enforcement and real-time cooking intelligence.
          </p>
          <div className="flex gap-3 mt-4">
            <a href="#" className="w-9 h-9 grid place-items-center rounded-full bg-forest-50 dark:bg-white/10 text-forest-600 dark:text-cream-50 hover:bg-forest-100 transition" aria-label="Twitter">
              <Twitter className="w-4 h-4" />
            </a>
            <a href="#" className="w-9 h-9 grid place-items-center rounded-full bg-forest-50 dark:bg-white/10 text-forest-600 dark:text-cream-50 hover:bg-forest-100 transition" aria-label="GitHub">
              <Github className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-forest-800 dark:text-cream-50 mb-3">Explore</h4>
          <ul className="space-y-2">
            {LINKS.map((l) => (
              <li key={l.to}>
                <button onClick={() => navigate(l.to)} className="text-sm text-forest-600 dark:text-cream-50/70 hover:text-forest-800 dark:hover:text-amber-300 transition">
                  {l.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-forest-800 dark:text-cream-50 mb-3">The philosophy</h4>
          <p className="text-sm text-forest-600 dark:text-cream-50/70 italic leading-relaxed">
            "We don't just generate recipes. We help you cook with what you have, respecting your dietary choices and hard allergy safety."
          </p>
        </div>
      </div>
      <div className="border-t border-forest-100 dark:border-white/10 py-5 text-center text-xs text-forest-400 dark:text-cream-50/50">
        © {new Date().getFullYear()} Chef Mate AI. Built for the love of good food.
      </div>
    </footer>
  );
}

