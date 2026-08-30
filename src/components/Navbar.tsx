import { useEffect, useState } from 'react';
import { Menu, X, ChefHat, Activity, TrendingUp, Sparkles, Bookmark, User, Search, Sun, Moon, Gamepad2, Bot } from 'lucide-react';
import { useRouter } from '@/router/Router';
import { useApp } from '@/context/AppContext';
import { cn } from '@/utils/format';

const NAV = [
  { label: 'Food Search', to: '/search', icon: Search },
  { label: 'Discover', to: '/discover', icon: Sparkles },
  { label: 'Food AI', to: '/food-ai', icon: Bot },
  { label: 'Gaming', to: '/gaming', icon: Gamepad2 },
  { label: 'Nutrition Tracker', to: '/nutrition', icon: Activity },
  { label: 'Viral Trends', to: '/trends', icon: TrendingUp },
  { label: 'Saved Recipes', to: '/saved', icon: Bookmark },
];

export default function Navbar() {
  const { path, navigate } = useRouter();
  const { theme, toggleTheme } = useApp();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [path]);

  const isActive = (to: string) => path === to;

  return (
    <header
      className={cn(
        'sticky top-0 z-40 transition-all duration-300',
        scrolled
          ? 'bg-cream-50/90 dark:bg-forest-950/90 backdrop-blur-md shadow-soft border-b border-forest-100/50 dark:border-white/10'
          : 'bg-transparent',
      )}
    >
      <nav className="container-max section-pad h-16 flex items-center justify-between">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 group"
          aria-label="Chef Mate AI home"
        >
          <span className="grid place-items-center w-9 h-9 rounded-2xl bg-forest-500 dark:bg-amber-400 text-white dark:text-forest-950 shadow-soft group-hover:scale-105 transition">
            <ChefHat className="w-5 h-5" />
          </span>
          <span className="font-display text-lg font-semibold text-forest-800 dark:text-cream-50">
            Chef Mate <span className="text-forest-500 dark:text-amber-400">AI</span>
          </span>
        </button>

        <div className="hidden lg:flex items-center gap-1">
          {NAV.map((n) => {
            const Icon = n.icon;
            return (
              <button
                key={n.to}
                onClick={() => navigate(n.to)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition',
                  isActive(n.to)
                    ? 'bg-forest-50 dark:bg-white/15 text-forest-700 dark:text-amber-300 shadow-soft'
                    : 'text-forest-600 dark:text-cream-50/80 hover:text-forest-800 dark:hover:text-white hover:bg-forest-50/60 dark:hover:bg-white/10',
                )}
              >
                <Icon className="w-3.5 h-3.5 opacity-80" />
                <span>{n.label}</span>
              </button>
            );
          })}
        </div>

        <div className="hidden lg:flex items-center gap-2">
          {/* DARK MODE TOGGLE */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full border border-forest-100 dark:border-white/15 bg-white dark:bg-forest-900 hover:bg-forest-50 dark:hover:bg-forest-800 text-forest-700 dark:text-amber-300 shadow-soft transition"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={() => navigate('/preferences')}
            className="p-2 rounded-full border border-forest-100 dark:border-white/15 bg-white dark:bg-forest-900 hover:bg-forest-50 dark:hover:bg-forest-800 text-forest-700 dark:text-cream-50 shadow-soft transition"
            title="Personalize Profile & Preferences"
          >
            <User className="w-4 h-4" />
          </button>

          <button onClick={() => navigate('/search')} className="btn-primary py-2 px-4 text-xs">
            Search Food
          </button>
        </div>

        <div className="lg:hidden flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-white dark:bg-forest-900 border border-forest-100 dark:border-white/15 text-forest-700 dark:text-amber-300"
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            className="grid place-items-center w-10 h-10 rounded-xl bg-white dark:bg-forest-900 border border-forest-100 dark:border-white/15 shadow-soft text-forest-700 dark:text-cream-50"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="lg:hidden bg-cream-50 dark:bg-forest-950 border-t border-forest-100 dark:border-white/10 animate-fade-in shadow-lift">
          <div className="section-md py-4 px-4 flex flex-col gap-1">
            {NAV.map((n) => {
              const Icon = n.icon;
              return (
                <button
                  key={n.to}
                  onClick={() => navigate(n.to)}
                  className={cn(
                    'text-left px-4 py-3 rounded-2xl text-sm font-semibold flex items-center gap-2 transition',
                    isActive(n.to)
                      ? 'bg-forest-50 dark:bg-white/15 text-forest-700 dark:text-amber-300'
                      : 'text-forest-700 dark:text-cream-50/80 hover:bg-forest-50/60 dark:hover:bg-white/10',
                  )}
                >
                  <Icon className="w-4 h-4 text-forest-500 dark:text-amber-400" />
                  <span>{n.label}</span>
                </button>
              );
            })}
            <button
              onClick={() => navigate('/preferences')}
              className="text-left px-4 py-3 rounded-2xl text-sm font-semibold flex items-center gap-2 text-forest-700 dark:text-cream-50/80 hover:bg-forest-50/60 dark:hover:bg-white/10 transition"
            >
              <User className="w-4 h-4 text-forest-500 dark:text-amber-400" />
              <span>Personalize Kitchen</span>
            </button>
            <button
              onClick={() => navigate('/search')}
              className="btn-primary mt-2 w-full"
            >
              Food Search
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

