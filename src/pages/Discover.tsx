import { ArrowRight, Sparkles, Search } from 'lucide-react';
import IngredientInput from '@/components/IngredientInput';
import { useApp } from '@/context/AppContext';
import { useRouter } from '@/router/Router';

export default function Discover() {
  const { selectedIngredients } = useApp();
  const { navigate } = useRouter();

  const goNext = () => {
    if (selectedIngredients.length === 0) return;
    navigate('/preferences');
  };

  return (
    <div className="container-max section-pad py-10 sm:py-14">
      <div className="text-center max-w-2xl mx-auto animate-fade-up">
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-forest-900 dark:text-cream-50">
          What ingredients do you have?
        </h1>
        <p className="mt-3 text-forest-600 dark:text-cream-50/70 text-lg">
          Add the ingredients in your kitchen. Chef Mate AI will match them against 500+ recipes while strictly respecting your hard allergy profile.
        </p>
      </div>

      <div className="mt-10 grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-6 sm:p-8 animate-fade-up" style={{ animationDelay: '80ms' }}>
          <IngredientInput
            showCategories
            ctaLabel="Continue to Preferences"
            ctaTo="/preferences"
            helper="Add at least one ingredient to continue."
          />
        </div>

        <div className="card p-6 sm:p-8 flex flex-col justify-between animate-fade-up" style={{ animationDelay: '160ms' }}>
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="grid place-items-center w-8 h-8 rounded-xl bg-forest-500 text-white">
                <Search className="w-4 h-4" />
              </span>
              <h2 className="font-display text-xl font-semibold text-forest-800 dark:text-cream-50">Looking for a specific dish?</h2>
            </div>
            <p className="text-sm text-forest-500 dark:text-cream-50/70 leading-relaxed mb-6">
              You can also use our direct <strong>Food Search</strong> to look up specific meals like Biryani, Pizza, Pasta, Tacos, or Paneer!
            </p>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-forest-50 to-amber-50/60 dark:from-forest-900/60 dark:to-forest-950/60 border border-forest-100 dark:border-white/10 p-5 text-center">
            <Sparkles className="w-8 h-8 text-forest-500 dark:text-amber-400 mx-auto mb-2" />
            <p className="text-xs font-semibold text-forest-800 dark:text-cream-50">Direct Food Search</p>
            <p className="text-[11px] text-forest-500 dark:text-cream-50/60 mt-1">Instant recipe matching with active allergy safety.</p>
            <button onClick={() => navigate('/search')} className="btn-primary mt-4 w-full py-2.5 text-xs">
              Go to Food Search
            </button>
          </div>
        </div>
      </div>

      <div className="mt-12 text-center">
        <h3 className="font-display text-xl font-semibold text-forest-800 dark:text-cream-50">Ready to find your match?</h3>
        <button
          onClick={goNext}
          disabled={selectedIngredients.length === 0}
          className="btn-primary mt-4"
        >
          Continue to Personalize <ArrowRight className="w-5 h-5" />
        </button>
        {selectedIngredients.length === 0 && (
          <p className="text-sm text-clay-400 mt-2">Add at least one ingredient to continue.</p>
        )}
      </div>
    </div>
  );
}

