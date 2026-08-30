import { useEffect, useState } from 'react';
import { ArrowRight, Sparkles, Zap } from 'lucide-react';
import { useRouter } from '@/router/Router';
import { AGENTS } from '@/data/mockData';
import { cn } from '@/utils/format';

const WORKFLOW = [
  { label: 'User', icon: '👤' },
  { label: 'Ingredient Agent', icon: '🧺' },
  { label: 'Preference Agent', icon: '🧭' },
  { label: 'Recipe Agent', icon: '🍳' },
  { label: 'Validation Agent', icon: '✅' },
  { label: 'Personalization Agent', icon: '🎯' },
  { label: 'Waste Reduction Agent', icon: '♻️' },
  { label: 'Recommendation', icon: '🍽️' },
];

export default function HowItWorks() {
  const { navigate } = useRouter();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setActive((a) => (a + 1) % WORKFLOW.length), 1100);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="container-max section-pad py-10 sm:py-14">
      <div className="text-center max-w-2xl mx-auto animate-fade-up">
        <span className="inline-flex items-center gap-2 rounded-full bg-forest-50 text-forest-700 px-4 py-1.5 text-sm font-medium border border-forest-100">
          <Sparkles className="w-4 h-4" /> Agentic AI Architecture
        </span>
        <h1 className="mt-4 font-display text-3xl sm:text-4xl font-semibold text-forest-900">Meet the ChefMate AI Agents</h1>
        <p className="mt-3 text-forest-600">
          Instead of simply generating recipes, ChefMate uses specialized AI agents that work together.
        </p>
      </div>

      {/* animated workflow */}
      <section className="mt-12 card p-6 sm:p-10 animate-fade-up" style={{ animationDelay: '80ms' }}>
        <h2 className="font-display text-xl font-semibold text-forest-800 mb-6 text-center">The agent pipeline</h2>
        <div className="flex flex-col items-center gap-2">
          {WORKFLOW.map((node, i) => {
            const isActive = active === i;
            return (
              <div key={node.label} className="flex flex-col items-center w-full max-w-xs">
                <div
                  className={cn(
                    'w-full flex items-center gap-3 rounded-2xl border px-5 py-3.5 transition-all duration-300',
                    isActive
                      ? 'bg-forest-500 text-white border-forest-500 shadow-lift scale-[1.03]'
                      : i < active
                        ? 'bg-forest-50 text-forest-600 border-forest-100'
                        : 'bg-white text-forest-500 border-forest-100',
                  )}
                >
                  <span className="text-2xl">{node.icon}</span>
                  <span className="font-medium">{node.label}</span>
                  {isActive && <Zap className="w-4 h-4 ml-auto animate-pulse" />}
                </div>
                {i < WORKFLOW.length - 1 && (
                  <div className="w-px h-5 bg-forest-200" />
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* agents detail */}
      <section className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {AGENTS.map((a, i) => (
          <article
            key={a.id}
            className="card p-6 hover:shadow-lift transition-shadow animate-fade-up"
            style={{ animationDelay: `${i * 80}ms` }
          }>
            <div className="flex items-center gap-3">
              <span className="grid place-items-center w-12 h-12 rounded-2xl bg-forest-50 text-2xl">{a.icon}</span>
              <h3 className="font-display text-lg font-semibold text-forest-800">{a.name}</h3>
            </div>
            <p className="mt-3 text-sm text-forest-600">{a.purpose}</p>
            <div className="mt-4 space-y-2 text-xs">
              <div className="rounded-xl bg-forest-50/60 p-3">
                <p className="font-semibold text-forest-400 mb-0.5">Input</p>
                <p className="text-forest-700">{a.exampleInput}</p>
              </div>
              <div className="rounded-xl bg-amber-50/60 p-3">
                <p className="font-semibold text-amber-600 mb-0.5">Output</p>
                <p className="text-amber-700">{a.exampleOutput}</p>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* comparison */}
      <section className="mt-12 grid md:grid-cols-2 gap-5 animate-fade-up">
        <div className="card p-6 sm:p-8 border-clay-100">
          <p className="text-xs font-semibold uppercase tracking-wide text-clay-400">Traditional recipe search</p>
          <h3 className="mt-1 font-display text-xl font-semibold text-forest-800">User → Search → Recipe</h3>
          <div className="mt-5 flex items-center gap-2 flex-wrap text-sm">
            {['User', 'Search', 'Recipe'].map((l, i) => (
              <div key={l} className="flex items-center gap-2">
                <span className="rounded-xl bg-clay-50 text-clay-500 px-3 py-2">{l}</span>
                {i < 2 && <span className="text-clay-300">→</span>}
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-forest-500">
            You already need to know what you want. It doesn't consider what you actually have.
          </p>
        </div>

        <div className="card p-6 sm:p-8 bg-gradient-to-br from-forest-50/80 to-amber-50/50 border-forest-100">
          <p className="text-xs font-semibold uppercase tracking-wide text-forest-500">ChefMate</p>
          <h3 className="mt-1 font-display text-xl font-semibold text-forest-800">User → Multiple AI Agents → Personalized Recipe</h3>
          <div className="mt-5 flex items-center gap-1.5 flex-wrap text-xs">
            {['User', 'Agents', 'Recipe', 'Cook'].map((l, i) => (
              <div key={l} className="flex items-center gap-1.5">
                <span className="rounded-lg bg-forest-500 text-white px-2.5 py-1.5 font-medium">{l}</span>
                {i < 3 && <span className="text-forest-400">→</span>}
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-forest-600">
            ChefMate asks <em>"What do you have?"</em> and <em>"What are you craving?"</em> — then figures out what you can realistically make.
          </p>
        </div>
      </section>

      {/* philosophy */}
      <section className="mt-12 rounded-3xl bg-forest-900 text-white p-8 sm:p-12 text-center animate-fade-up">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold">We don't just generate recipes.</h2>
        <p className="mt-3 text-cream-50/80 max-w-xl mx-auto">
          We help you decide what to cook with what you already have — reducing waste, saving money, and making great meals effortless.
        </p>
        <button onClick={() => navigate('/discover')} className="btn-secondary mt-6 bg-white text-forest-700 border-transparent hover:bg-amber-50">
          Try it now <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
}
