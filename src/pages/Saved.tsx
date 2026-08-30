import { useState } from 'react';
import { Heart, Search, ArrowRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useRouter } from '@/router/Router';
import RecipeCard from '@/components/RecipeCard';
import { cn } from '@/utils/format';

const FILTERS = ['All', 'Quick', 'Healthy', 'Budget', 'Favorites'] as const;
type Filter = typeof FILTERS[number];

export default function Saved() {
  const { savedRecipes, toggleSaved, favorites, toggleFavorite } = useApp();
  const { navigate } = useRouter();
  const [filter, setFilter] = useState<Filter>('All');

  const filtered = savedRecipes.filter((r) => {
    if (filter === 'All') return true;
    if (filter === 'Quick') return r.quick;
    if (filter === 'Healthy') return r.healthy;
    if (filter === 'Budget') return r.budget;
    if (filter === 'Favorites') return favorites.includes(r.id);
    return true;
  });

  return (
    <div className="container-max section-pad py-10 sm:py-14">
      <div className="text-center max-w-2xl mx-auto animate-fade-up">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-forest-900 dark:text-cream-50">Your Saved Recipes</h1>
        <p className="mt-2 text-forest-600">Your personal collection of meals worth making again.</p>
      </div>

      {savedRecipes.length === 0 ? (
        <div className="mt-10 card p-12 text-center animate-fade-up" style={{ animationDelay: '80ms' }}>
          <div className="text-5xl">🛒</div>
          <h3 className="mt-4 font-display text-xl font-semibold text-forest-800">No saved recipes yet.</h3>
          <p className="text-forest-500 mt-2 max-w-sm mx-auto">Find something delicious and save it here for later.</p>
          <button onClick={() => navigate('/discover')} className="btn-primary mt-5">
            Discover Recipes <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8 flex flex-wrap justify-center gap-2 animate-fade-up" style={{ animationDelay: '60ms' }}>
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition',
                  filter === f ? 'bg-forest-500 text-white shadow-soft' : 'bg-white border border-forest-100 text-forest-600 hover:border-forest-300',
                )}
              >
                {f === 'Favorites' && <Heart className="w-3.5 h-3.5" />} {f}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="mt-10 card p-10 text-center">
              <Search className="w-8 h-8 mx-auto text-forest-300" />
              <p className="mt-3 text-forest-600">No recipes in this filter yet.</p>
            </div>
          ) : (
            <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((r, i) => (
                <div key={r.id} className="relative animate-fade-up" style={{ animationDelay: `${i * 70}ms` }}>
                  <RecipeCard recipe={r} index={i} saved onSave={() => toggleSaved(r)} />
                  <button
                    onClick={() => toggleFavorite(r.id)}
                    className={cn(
                      'absolute bottom-5 right-5 z-10 grid place-items-center w-9 h-9 rounded-full shadow-soft transition',
                      favorites.includes(r.id) ? 'bg-amber-400 text-white' : 'bg-white text-forest-400 hover:text-amber-500',
                    )}
                    aria-label="Toggle favorite"
                  >
                    <Heart className="w-4 h-4" fill={favorites.includes(r.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
