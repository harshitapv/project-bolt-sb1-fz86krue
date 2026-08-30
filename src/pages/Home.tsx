import { ArrowRight, Sparkles, Clock, Wallet, Flame, Leaf, Recycle, GraduationCap, Search, ShieldCheck, User } from 'lucide-react';
import { useRouter } from '@/router/Router';
import { useApp } from '@/context/AppContext';
import IngredientInput from '@/components/IngredientInput';
import { QUICK_MODES, HOW_STEPS, AI_WORKFLOW } from '@/data/mockData';

const MODE_ICONS: Record<string, typeof Sparkles> = {
  '⚡': Clock,
  '💰': Wallet,
  '🌶️': Flame,
  '🥗': Leaf,
  '♻️': Recycle,
  '🎓': GraduationCap,
};

export default function Home() {
  const { navigate } = useRouter();
  const { preferences, userProfile } = useApp();

  const activeAllergies = Array.from(new Set([...(preferences.allergies || []), ...(userProfile.allergies || [])]));
  const activeDiet = preferences.diet || userProfile.dietaryType;

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-forest-100/60 dark:bg-forest-900/30 blur-3xl" />
          <div className="absolute top-40 -left-24 w-80 h-80 rounded-full bg-amber-100/60 dark:bg-amber-950/20 blur-3xl" />
        </div>
        <div className="container-max section-pad pt-12 pb-16 sm:pt-20 sm:pb-24 grid lg:grid-cols-2 gap-12 items-center">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-forest-50 dark:bg-white/10 text-forest-700 dark:text-amber-300 px-4 py-1.5 text-sm font-medium border border-forest-100 dark:border-white/15">
              <Sparkles className="w-4 h-4" /> Chef Mate AI — Smart Kitchen & Cooking Assistant
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-semibold text-forest-900 dark:text-cream-50 leading-[1.05]">
              Turn what you have <br /> into what you <span className="text-forest-500 dark:text-amber-400">crave.</span>
            </h1>
            <p className="mt-5 text-lg text-forest-600 dark:text-cream-50/70 max-w-md">
              Tell Chef Mate AI what's in your kitchen or search your favorite dishes. Get recipes tailored strictly to your taste, time, and hard allergy safety.
            </p>

            {/* PERSONALIZATION BADGE SUMMARY */}
            {(activeDiet || activeAllergies.length > 0 || userProfile.favouriteCuisines.length > 0) && (
              <div className="mt-5 p-3.5 rounded-2xl bg-forest-50/80 dark:bg-white/10 border border-forest-100 dark:border-white/15 text-xs flex flex-wrap items-center gap-2">
                <span className="font-semibold text-forest-800 dark:text-cream-50 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-forest-500 dark:text-amber-400" /> Active Profile:
                </span>
                {activeDiet && <span className="chip text-[11px] py-0.5">{activeDiet}</span>}
                {activeAllergies.length > 0 && (
                  <span className="chip text-[11px] py-0.5 bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-900">
                    <ShieldCheck className="w-3 h-3 text-rose-600" /> {activeAllergies.join(', ')} Allergy Safe
                  </span>
                )}
                <button
                  onClick={() => navigate('/preferences')}
                  className="text-forest-600 dark:text-amber-300 underline font-medium hover:text-forest-800 ml-auto"
                >
                  Edit Preferences
                </button>
              </div>
            )}

            <div className="mt-7 flex flex-wrap gap-3">
              <button onClick={() => navigate('/search')} className="btn-primary text-base px-7 py-3.5">
                <Search className="w-5 h-5" /> Food Search
              </button>
              <button onClick={() => navigate('/discover')} className="btn-secondary text-base px-7 py-3.5">
                Ingredient Match <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-8 flex items-center gap-6 text-sm text-forest-500 dark:text-cream-50/60">
              <div><span className="font-semibold text-forest-700 dark:text-cream-50">6</span> AI agents</div>
              <div className="w-px h-4 bg-forest-100 dark:bg-white/15" />
              <div><span className="font-semibold text-forest-700 dark:text-cream-50">500+</span> recipes</div>
              <div className="w-px h-4 bg-forest-100 dark:bg-white/15" />
              <div><span className="font-semibold text-forest-700 dark:text-cream-50">100%</span> allergy protected</div>
            </div>
          </div>

          <div className="relative animate-fade-up" style={{ animationDelay: '120ms' }}>
            <div className="relative rounded-3xl overflow-hidden shadow-lift aspect-[4/3]">
              <img
                src="https://images.pexels.com/photos/28503589/pexels-photo-28503589.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
                alt="A vibrant homemade meal"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-white/90 dark:bg-forest-900/90 backdrop-blur rounded-2xl p-4 shadow-soft border border-white/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-forest-500 dark:text-cream-50/60">Tonight's pick</p>
                    <p className="font-display font-semibold text-forest-800 dark:text-cream-50">Spicy Egg Fried Rice</p>
                  </div>
                  <span className="bg-forest-500 dark:bg-amber-400 text-white dark:text-forest-950 text-xs font-bold px-3 py-1 rounded-full">94% MATCH</span>
                </div>
              </div>
            </div>
            <div className="absolute -top-4 -right-4 bg-amber-400 text-forest-900 text-sm font-semibold rounded-2xl px-4 py-2 shadow-lift rotate-3 hidden sm:block">
              Made with what you have 🍳
            </div>
          </div>
        </div>
      </section>

      {/* INGREDIENT PREVIEW */}
      <section className="container-max section-pad py-12">
        <div className="card p-6 sm:p-8">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-forest-900 dark:text-cream-50">What's in your kitchen?</h2>
          <p className="text-forest-500 dark:text-cream-50/70 mt-1 mb-6">Add a few ingredients and let Chef Mate AI recommend the perfect recipe.</p>
          <IngredientInput helper="You don't need a perfect list. We'll work with what you have." />
        </div>
      </section>

      {/* QUICK MODES */}
      <section className="container-max section-pad py-12">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-forest-900 dark:text-cream-50 text-center">Pick a mood, skip the thinking</h2>
        <p className="text-forest-500 dark:text-cream-50/70 text-center mt-2 mb-8">Quick modes that set your preferences in one tap.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {QUICK_MODES.map((m, i) => {
            const Icon = MODE_ICONS[m.icon] ?? Sparkles;
            return (
              <button
                key={m.title}
                onClick={() => navigate('/discover')}
                className="card p-6 text-left hover:shadow-lift hover:-translate-y-1 transition-all duration-300 group animate-fade-up"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <div className="flex items-center gap-3">
                  <span className="grid place-items-center w-12 h-12 rounded-2xl bg-forest-50 dark:bg-white/10 text-forest-600 dark:text-amber-400 group-hover:bg-forest-500 dark:group-hover:bg-amber-400 group-hover:text-white dark:group-hover:text-forest-950 transition">
                    <Icon className="w-6 h-6" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-forest-800 dark:text-cream-50">{m.title}</h3>
                  </div>
                </div>
                <p className="text-sm text-forest-500 dark:text-cream-50/70 mt-3">{m.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container-max section-pad py-12">
        <div className="grid lg:grid-cols-3 gap-6">
          {HOW_STEPS.map((s, i) => (
            <div key={s.n} className="card p-7 animate-fade-up" style={{ animationDelay: `${i * 80}ms` }}>
              <span className="font-display text-4xl font-semibold text-forest-200 dark:text-cream-50/20">{s.n}</span>
              <h3 className="mt-2 font-display text-xl font-semibold text-forest-800 dark:text-cream-50">{s.title}</h3>
              <p className="text-forest-500 dark:text-cream-50/70 mt-1.5">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* AI SECTION */}
      <section className="container-max section-pad py-16">
        <div className="card p-8 sm:p-12 bg-gradient-to-br from-forest-50/80 to-amber-50/50 dark:from-forest-900/80 dark:to-forest-950/80 border-forest-100 dark:border-white/10">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-white/10 px-4 py-1.5 text-sm font-medium text-forest-600 dark:text-amber-300 border border-forest-100 dark:border-white/10">
              <Sparkles className="w-4 h-4" /> Agentic AI Architecture
            </span>
            <h2 className="mt-4 font-display text-3xl sm:text-4xl font-semibold text-forest-900 dark:text-cream-50">Not just a generic recipe generator.</h2>
            <p className="mt-4 text-forest-600 dark:text-cream-50/70">
              Chef Mate AI coordinates 6 specialized AI agents to analyze your ingredients, validate dietary constraints, enforce hard allergy safety, and reduce kitchen food waste.
            </p>
          </div>

          <div className="mt-10 flex flex-col items-center gap-3">
            {AI_WORKFLOW.map((label, i) => (
              <div key={label} className="flex flex-col items-center animate-fade-up" style={{ animationDelay: `${i * 120}ms` }}>
                <div className="px-5 py-3 rounded-2xl bg-white dark:bg-forest-900 shadow-soft border border-forest-100 dark:border-white/10 font-medium text-forest-700 dark:text-cream-50">
                  {label}
                </div>
                {i < AI_WORKFLOW.length - 1 && (
                  <div className="w-px h-6 bg-forest-300 dark:bg-white/20 animate-flow" style={{ animationDelay: `${i * 200}ms` }} />
                )}
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <button onClick={() => navigate('/case-study')} className="btn-secondary">
              See how the agents work <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="container-max section-pad py-16">
        <div className="rounded-3xl bg-forest-500 dark:bg-forest-900 text-white p-10 sm:p-14 text-center shadow-lift relative overflow-hidden border border-transparent dark:border-white/10">
          <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-forest-400/40 blur-2xl" />
          <div className="absolute -bottom-12 -left-8 w-56 h-56 rounded-full bg-amber-400/30 blur-2xl" />
          <h2 className="font-display text-3xl sm:text-4xl font-semibold relative">Got ingredients? Let's make dinner.</h2>
          <p className="mt-3 text-forest-50 relative">Your next great meal is already in your kitchen.</p>
          <button onClick={() => navigate('/search')} className="btn-secondary mt-7 bg-white text-forest-700 dark:bg-amber-400 dark:text-forest-950 border-transparent hover:bg-amber-50 relative">
            Food Search <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>
    </div>
  );
}

