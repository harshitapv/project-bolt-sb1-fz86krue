import { useState } from 'react';
import {
  ArrowLeft, ArrowRight, ChefHat, Sparkles, Users, Lightbulb, Target,
  Palette, Cpu, Workflow, TrendingUp, Rocket, Check, X, Leaf, Recycle,
  Clock, Wallet, Camera, Brain, CheckCircle2, ArrowRight as ArrowRightIcon,
} from 'lucide-react';
import { useRouter } from '@/router/Router';
import { AGENTS } from '@/data/mockData';
import { cn } from '@/utils/format';

const PAGES = [
  { id: 'cover', title: 'Overview', icon: Sparkles },
  { id: 'challenge', title: 'The Challenge', icon: Target },
  { id: 'solution', title: 'The Solution', icon: Lightbulb },
  { id: 'experience', title: 'Design & Experience', icon: Palette },
  { id: 'architecture', title: 'Technology & Agents', icon: Cpu },
  { id: 'journey', title: 'The Demo Journey', icon: Workflow },
  { id: 'impact', title: 'Impact & Future', icon: TrendingUp },
];

export default function CaseStudy() {
  const { navigate } = useRouter();
  const [page, setPage] = useState(0);
  const current = PAGES[page];
  const isLast = page === PAGES.length - 1;

  const next = () => !isLast && setPage((p) => p + 1);
  const prev = () => page > 0 && setPage((p) => p - 1);

  return (
    <div className="min-h-screen bg-cream-50">
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-cream-50/90 backdrop-blur-md border-b border-forest-100">
        <div className="container-max section-pad h-14 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2">
            <span className="grid place-items-center w-8 h-8 rounded-xl bg-forest-500 text-white">
              <ChefHat className="w-4 h-4" />
            </span>
            <span className="font-display text-sm font-semibold text-forest-800 hidden sm:block">
              ChefMate — Case Study
            </span>
          </button>
          <span className="text-xs font-medium text-forest-400">
            {page + 1} / {PAGES.length}
          </span>
          <button onClick={() => navigate('/')} className="text-sm text-forest-500 hover:text-forest-700 transition">
            Exit
          </button>
        </div>
        {/* progress */}
        <div className="h-0.5 bg-forest-100">
          <div className="h-full bg-forest-500 transition-all duration-500" style={{ width: `${((page + 1) / PAGES.length) * 100}%` }} />
        </div>
      </header>

      {/* Page nav pills */}
      <div className="container-max section-pad pt-6">
        <div className="flex flex-wrap gap-2 justify-center">
          {PAGES.map((p, i) => (
            <button
              key={p.id}
              onClick={() => setPage(i)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition',
                i === page ? 'bg-forest-500 text-white shadow-soft' : 'bg-white border border-forest-100 text-forest-500 hover:border-forest-300',
              )}
            >
              <p.icon className="w-3.5 h-3.5" /> {p.title}
            </button>
          ))}
        </div>
      </div>

      {/* Page content */}
      <div className="container-max section-pad py-8 sm:py-12">
        <div key={page} className="animate-fade-up max-w-3xl mx-auto">
          {page === 0 && <CoverPage />}
          {page === 1 && <ChallengePage />}
          {page === 2 && <SolutionPage />}
          {page === 3 && <ExperiencePage />}
          {page === 4 && <ArchitecturePage />}
          {page === 5 && <JourneyPage />}
          {page === 6 && <ImpactPage />}
        </div>
      </div>

      {/* Nav buttons */}
      <div className="container-max section-pad pb-16">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button
            onClick={prev}
            disabled={page === 0}
            className="btn-secondary text-sm disabled:opacity-30"
          >
            <ArrowLeft className="w-4 h-4" /> Previous
          </button>
          {!isLast ? (
            <button onClick={next} className="btn-primary text-sm">
              Next <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={() => navigate('/discover')} className="btn-primary text-sm">
              Try the app <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── PAGE 1: COVER ─────────────────────────── */
function CoverPage() {
  return (
    <div className="text-center">
      <span className="inline-flex items-center gap-2 rounded-full bg-forest-50 text-forest-700 px-4 py-1.5 text-sm font-medium border border-forest-100">
        <Sparkles className="w-4 h-4" /> Product Case Study · 2026
      </span>
      <div className="mt-8 relative rounded-3xl overflow-hidden shadow-lift aspect-[16/8]">
        <img
          src="https://images.pexels.com/photos/28503589/pexels-photo-28503589.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
          alt="ChefMate"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-8 text-left text-white">
          <p className="text-cream-50/80 text-sm">An intelligent cooking assistant powered by agentic AI</p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold mt-1">ChefMate</h1>
        </div>
      </div>

      <h2 className="mt-10 font-display text-2xl sm:text-3xl font-semibold text-forest-900">
        "Turn what you have into what you crave."
      </h2>
      <p className="mt-4 text-forest-600 max-w-xl mx-auto">
        ChefMate is a premium food-tech assistant that looks at what's already in your kitchen,
        asks a few quick questions, and recommends meals you can realistically make — reducing waste,
        saving money, and ending the daily "what do I cook?" struggle.
      </p>

      <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'AI Agents', value: '6' },
          { label: 'Recipes', value: '500+' },
          { label: 'Routes', value: '9' },
          { label: 'Food Waste Cut', value: 'Up to 40%' },
        ].map((s) => (
          <div key={s.label} className="card p-4 text-center">
            <p className="font-display text-2xl sm:text-3xl font-semibold text-forest-600">{s.value}</p>
            <p className="text-xs text-forest-400 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap justify-center gap-2">
        {['React', 'TypeScript', 'Tailwind CSS', 'Agentic AI', 'Supabase-ready', 'Computer Vision-ready'].map((t) => (
          <span key={t} className="chip">{t}</span>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────── PAGE 2: CHALLENGE ─────────────────────────── */
function ChallengePage() {
  return (
    <article>
      <SectionHeader icon={Target} eyebrow="01 — The Problem" title="The Challenge" />
      <p className="text-forest-600 mt-4 text-lg">
        Every day, millions of people stand in front of an open fridge and ask the same question:
        <em> "What can I make with this?"</em>
      </p>

      <div className="mt-8 grid sm:grid-cols-2 gap-4">
        <div className="card p-6 border-clay-100">
          <div className="flex items-center gap-2 text-clay-500 mb-3">
            <X className="w-5 h-5" />
            <h3 className="font-display font-semibold text-forest-800">Traditional recipe platforms</h3>
          </div>
          <p className="text-sm text-forest-600 mb-3">They ask: <em>"What recipe do you want?"</em></p>
          <ul className="space-y-2 text-sm text-forest-500">
            <li>• You need to already know what you want to cook</li>
            <li>• They don't consider what you actually have</li>
            <li>• You discover missing ingredients mid-cook</li>
            <li>• No awareness of expiry or waste</li>
          </ul>
        </div>
        <div className="card p-6 bg-forest-50/60 border-forest-100">
          <div className="flex items-center gap-2 text-forest-600 mb-3">
            <Check className="w-5 h-5" />
            <h3 className="font-display font-semibold text-forest-800">ChefMate asks instead</h3>
          </div>
          <ul className="space-y-2 text-sm text-forest-600">
            <li>• "What do you have?"</li>
            <li>• "What are you craving?"</li>
            <li>• "How much time do you have?"</li>
            <li>• "What is your budget?"</li>
            <li>• "What are you willing to buy?"</li>
          </ul>
        </div>
      </div>

      <h3 className="mt-10 font-display text-xl font-semibold text-forest-800">The real-world stakes</h3>
      <div className="mt-4 space-y-3">
        {[
          { stat: '1.3 billion tonnes', label: 'of food wasted globally each year (UN FAO)', icon: Recycle },
          { stat: '33%', label: 'of all food produced is lost or wasted', icon: Leaf },
          { stat: '₹50,000+', label: 'estimated annual household food waste per Indian family', icon: Wallet },
          { stat: '40 min/day', label: 'average time people spend deciding what to cook', icon: Clock },
        ].map((s) => (
          <div key={s.label} className="card p-4 flex items-center gap-4">
            <span className="grid place-items-center w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 shrink-0">
              <s.icon className="w-5 h-5" />
            </span>
            <div>
              <p className="font-display text-lg font-semibold text-forest-800">{s.stat}</p>
              <p className="text-sm text-forest-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl bg-forest-900 text-white p-6">
        <p className="font-display text-lg">
          The gap isn't a lack of recipes — it's a lack of <span className="text-amber-400">decision-making</span> that accounts for what people actually have, want, and can afford.
        </p>
      </div>
    </article>
  );
}

/* ─────────────────────────── PAGE 3: SOLUTION ─────────────────────────── */
function SolutionPage() {
  const features = [
    { icon: Camera, title: 'Fridge Scanner', desc: 'Upload a photo of your fridge; computer vision identifies ingredients with confidence scores. Swap in a real CV API anytime.' },
    { icon: Brain, title: 'AI Preference Interview', desc: 'A friendly 5-question conversation — not a form — captures mood, time, diet, hunger and shopping tolerance.' },
    { icon: Target, title: 'Recipe Match Score', desc: 'Every recipe gets a match percentage showing how well it fits your ingredients and preferences.' },
    { icon: Workflow, title: 'Multi-Agent AI', desc: 'Six specialized agents collaborate to understand, generate, validate, rank and personalize recipes.' },
    { icon: Recycle, title: 'Waste Reduction', desc: 'A dedicated agent prioritizes ingredients close to expiry, nudging users toward zero-waste cooking.' },
    { icon: ChefHat, title: 'AI Cooking Mode', desc: 'A distraction-free, step-by-step assistant with Chef Nova answering questions in real time.' },
  ];
  return (
    <article>
      <SectionHeader icon={Lightbulb} eyebrow="02 — The Product" title="The Solution" />
      <p className="text-forest-600 mt-4 text-lg">
        ChefMate flips the recipe model on its head. Instead of starting from a recipe, it starts from
        <strong> your reality</strong> — your ingredients, your time, your taste, your budget — and works backwards to the meals you can actually make tonight.
      </p>

      <h3 className="mt-8 font-display text-xl font-semibold text-forest-800">Key features</h3>
      <div className="mt-4 grid sm:grid-cols-2 gap-4">
        {features.map((f) => (
          <div key={f.title} className="card p-5">
            <span className="grid place-items-center w-11 h-11 rounded-2xl bg-forest-50 text-forest-600 mb-3">
              <f.icon className="w-5 h-5" />
            </span>
            <h4 className="font-display font-semibold text-forest-800">{f.title}</h4>
            <p className="text-sm text-forest-500 mt-1">{f.desc}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-10 font-display text-xl font-semibold text-forest-800">Modes for every situation</h3>
      <div className="mt-4 flex flex-wrap gap-2">
        {['⚡ Quick & Easy', '💰 Budget Friendly', '🌶️ Something Spicy', '🥗 Healthy', '♻️ Use It Before It Goes Bad', '🎓 Student Mode'].map((m) => (
          <span key={m} className="chip bg-amber-50 text-amber-700 border-amber-200">{m}</span>
        ))}
      </div>

      <div className="mt-8 rounded-2xl bg-gradient-to-br from-forest-50 to-amber-50/50 border border-forest-100 p-6">
        <p className="font-display text-lg text-forest-800">
          "We don't just generate recipes. We help you decide what to cook with what you already have."
        </p>
        <p className="text-sm text-forest-500 mt-2">— ChefMate AI product principle</p>
      </div>
    </article>
  );
}

/* ─────────────────────────── PAGE 4: EXPERIENCE ─────────────────────────── */
function ExperiencePage() {
  return (
    <article>
      <SectionHeader icon={Palette} eyebrow="03 — Design" title="Design & Experience" />
      <p className="text-forest-600 mt-4 text-lg">
        The product was designed to feel like a premium food-tech startup — warm, approachable, and confident — never a generic chatbot or a cluttered recipe site.
      </p>

      <h3 className="mt-8 font-display text-xl font-semibold text-forest-800">Brand system</h3>
      <div className="mt-4 grid sm:grid-cols-3 gap-3">
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-forest-400 mb-3">Primary</p>
          <div className="flex gap-2">
            {['#3e8c2e', '#5faa4a', '#8fc97a'].map((c) => (
              <div key={c} className="flex-1 h-12 rounded-xl shadow-soft" style={{ backgroundColor: c }} />
            ))}
          </div>
          <p className="text-sm text-forest-600 mt-2">Fresh green — trust, health, freshness</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-forest-400 mb-3">Accent</p>
          <div className="flex gap-2">
            {['#fba733', '#ffc05c', '#ffedcc'].map((c) => (
              <div key={c} className="flex-1 h-12 rounded-xl shadow-soft" style={{ backgroundColor: c }} />
            ))}
          </div>
          <p className="text-sm text-forest-600 mt-2">Warm amber — energy, appetite, joy</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-forest-400 mb-3">Neutral</p>
          <div className="flex gap-2">
            {['#fdfbf7', '#faf5ec', '#f3e9d6'].map((c) => (
              <div key={c} className="flex-1 h-12 rounded-xl shadow-soft border border-forest-50" style={{ backgroundColor: c }} />
            ))}
          </div>
          <p className="text-sm text-forest-600 mt-2">Cream — warmth, paper, kitchen</p>
        </div>
      </div>

      <h3 className="mt-8 font-display text-xl font-semibold text-forest-800">Typography</h3>
      <div className="mt-4 card p-6">
        <p className="font-display text-3xl font-semibold text-forest-900">Fraunces — Display</p>
        <p className="text-forest-500 text-sm">Used for headlines and recipe names. A warm serif with character.</p>
        <p className="font-sans text-lg text-forest-700 mt-4">Plus Jakarta Sans — Body</p>
        <p className="text-forest-500 text-sm">Used for body text and UI. Clean, modern, highly legible.</p>
      </div>

      <h3 className="mt-8 font-display text-xl font-semibold text-forest-800">Design principles</h3>
      <div className="mt-4 space-y-3">
        {[
          { t: 'Whitespace over clutter', d: 'Generous spacing lets every element breathe and reduces cognitive load.' },
          { t: 'Micro-interactions everywhere', d: 'Chips pop, cards lift, steps fade in — subtle motion makes the product feel alive.' },
          { t: 'Progressive disclosure', d: 'Complexity is revealed only when needed — modals, drawers, and step-by-step flows.' },
          { t: 'One-handed cooking mode', d: 'Cook Mode is optimized for messy hands: large touch targets, dark background, minimal UI.' },
          { t: 'Accessible by default', d: 'Semantic HTML, keyboard navigation, focus states, alt text, and high-contrast text.' },
        ].map((p) => (
          <div key={p.t} className="card p-4 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-forest-500 mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-forest-800">{p.t}</p>
              <p className="text-sm text-forest-500">{p.d}</p>
            </div>
          </div>
        ))}
      </div>

      <h3 className="mt-8 font-display text-xl font-semibold text-forest-800">Responsive across every device</h3>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {[
          { label: 'Desktop', w: 'w-full' },
          { label: 'Tablet', w: 'w-3/4' },
          { label: 'Mobile', w: 'w-1/3' },
        ].map((d) => (
          <div key={d.label} className="card p-4 text-center">
            <div className={cn('mx-auto h-16 rounded-lg bg-forest-50 border border-forest-100', d.w)} />
            <p className="text-xs text-forest-500 mt-2">{d.label}</p>
          </div>
        ))}
      </div>
    </article>
  );
}

/* ─────────────────────────── PAGE 5: ARCHITECTURE ─────────────────────────── */
function ArchitecturePage() {
  return (
    <article>
      <SectionHeader icon={Cpu} eyebrow="04 — Engineering" title="Technology & AI Agents" />

      <h3 className="mt-6 font-display text-xl font-semibold text-forest-800">Tech stack</h3>
      <div className="mt-4 grid sm:grid-cols-2 gap-3">
        {[
          { t: 'React + TypeScript', d: 'Type-safe, component-driven UI' },
          { t: 'Tailwind CSS', d: 'Utility-first styling with a custom design system' },
          { t: 'Custom hash router', d: 'Lightweight client-side routing for 9 routes' },
          { t: 'Context state management', d: 'Centralized app state flowing across all pages' },
          { t: 'Supabase-ready', d: 'Database, auth, and storage prepared for production' },
          { t: 'CV API-ready', d: 'Fridge Scanner structured for real computer vision' },
        ].map((s) => (
          <div key={s.t} className="card p-4 flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-forest-500 shrink-0" />
            <div>
              <p className="font-medium text-forest-800 text-sm">{s.t}</p>
              <p className="text-xs text-forest-500">{s.d}</p>
            </div>
          </div>
        ))}
      </div>

      <h3 className="mt-10 font-display text-xl font-semibold text-forest-800">The agentic AI pipeline</h3>
      <p className="text-forest-500 mt-2 text-sm">
        Instead of a single AI call, ChefMate chains six specialized agents. Each is an async function
        in <code className="text-forest-700 bg-forest-50 px-1.5 py-0.5 rounded text-xs">services/agents.ts</code> with
        mock logic — swappable for real LLM / vision API calls without touching the UI.
      </p>

      <div className="mt-5 flex flex-col items-center gap-1">
        {['👤 User', '🧺 Ingredient Agent', '🧭 Preference Agent', '🍳 Recipe Agent', '✅ Validation Agent', '🎯 Personalization Agent', '♻️ Waste Reduction Agent', '🍽️ Recommendation'].map((label, i) => (
          <div key={label} className="flex flex-col items-center">
            <div className={cn(
              'px-4 py-2.5 rounded-xl text-sm font-medium border transition',
              i === 0 || i === 7 ? 'bg-forest-500 text-white border-forest-500' : 'bg-white text-forest-700 border-forest-100',
            )}>
              {label}
            </div>
            {i < 7 && <div className="w-px h-3 bg-forest-200" />}
          </div>
        ))}
      </div>

      <h3 className="mt-10 font-display text-xl font-semibold text-forest-800">Agent profiles</h3>
      <div className="mt-4 space-y-3">
        {AGENTS.map((a, i) => (
          <div key={a.id} className="card p-5 animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="flex items-center gap-3">
              <span className="grid place-items-center w-11 h-11 rounded-2xl bg-forest-50 text-2xl">{a.icon}</span>
              <div>
                <h4 className="font-display font-semibold text-forest-800">{a.name}</h4>
                <p className="text-sm text-forest-500">{a.purpose}</p>
              </div>
            </div>
            <div className="mt-3 grid sm:grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-forest-50/60 p-3">
                <p className="font-semibold text-forest-400 mb-0.5">Example input</p>
                <p className="text-forest-700">{a.exampleInput}</p>
              </div>
              <div className="rounded-xl bg-amber-50/60 p-3">
                <p className="font-semibold text-amber-600 mb-0.5">Example output</p>
                <p className="text-amber-700">{a.exampleOutput}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <h3 className="mt-10 font-display text-xl font-semibold text-forest-800">Traditional vs. ChefMate</h3>
      <div className="mt-4 grid sm:grid-cols-2 gap-4">
        <div className="card p-5 border-clay-100">
          <p className="text-xs font-semibold uppercase text-clay-400">Traditional</p>
          <p className="font-display text-lg text-forest-800 mt-1">User → Search → Recipe</p>
          <p className="text-sm text-forest-500 mt-2">One step. No understanding of what you have or what you want.</p>
        </div>
        <div className="card p-5 bg-forest-50/60 border-forest-100">
          <p className="text-xs font-semibold uppercase text-forest-500">ChefMate</p>
          <p className="font-display text-lg text-forest-800 mt-1">User → 6 AI Agents → Personalized Recipe</p>
          <p className="text-sm text-forest-600 mt-2">Six reasoning steps that account for ingredients, preferences, feasibility and waste.</p>
        </div>
      </div>
    </article>
  );
}

/* ─────────────────────────── PAGE 6: JOURNEY ─────────────────────────── */
function JourneyPage() {
  const steps = [
    { n: '01', title: 'Homepage', desc: 'User lands on a warm hero, adds ingredients as chips, and picks a quick mode or hits "Cook Something".', icon: Sparkles },
    { n: '02', title: 'Discover ingredients', desc: 'User adds Rice, Eggs, Tomato, Onion, and Chilli — or scans their fridge with the CV-powered scanner.', icon: Camera },
    { n: '03', title: 'AI Preference Interview', desc: 'A friendly 5-question conversation: spicy mood, 20 minutes, normal meal, no restriction, minimal shopping.', icon: Brain },
    { n: '04', title: 'AI Analysis', desc: 'ChefMate runs all six agents with an animated loading sequence showing each reasoning step.', icon: Workflow },
    { n: '05', title: 'Personalized Results', desc: 'Spicy Egg Fried Rice appears at 94% match, with why-this-matches reasons and missing-ingredient alerts.', icon: Target },
    { n: '06', title: 'Recipe Details', desc: 'User sees what they have, what they are missing, substitution suggestions, and the full preparation list.', icon: ChefHat },
    { n: '07', title: 'Cooking Mode', desc: 'Step-by-step guided cooking with Chef Nova answering questions in real time — optimized for one-handed use.', icon: Clock },
    { n: '08', title: 'Finished Meal', desc: 'A celebration screen with options to rate, save, or cook something else.', icon: CheckCircle2 },
  ];
  return (
    <article>
      <SectionHeader icon={Workflow} eyebrow="05 — User Flow" title="The Demo Journey" />
      <p className="text-forest-600 mt-4 text-lg">
        The primary hackathon demo scenario walks a user from ingredients to a finished plate of
        <strong> Spicy Egg Fried Rice</strong> — in under two minutes.
      </p>

      <div className="mt-8 space-y-3">
        {steps.map((s, i) => (
          <div key={s.n} className="card p-5 flex items-start gap-4 animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
            <span className="grid place-items-center w-12 h-12 rounded-2xl bg-forest-50 text-forest-600 shrink-0">
              <s.icon className="w-5 h-5" />
            </span>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-semibold text-forest-300">{s.n}</span>
                <h4 className="font-display font-semibold text-forest-800">{s.title}</h4>
              </div>
              <p className="text-sm text-forest-500 mt-0.5">{s.desc}</p>
            </div>
            {i < steps.length - 1 && <ArrowRightIcon className="w-4 h-4 text-forest-200 hidden sm:block mt-4" />}
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl bg-forest-900 text-white p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-400 mb-2">Demo scenario inputs</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {['🍚 Rice', '🥚 Eggs', '🍅 Tomato', '🧅 Onion', '🌶️ Chilli'].map((c) => (
            <span key={c} className="rounded-full bg-white/10 px-3 py-1 text-sm">{c}</span>
          ))}
        </div>
        <p className="text-cream-50/80 text-sm">
          Preferences: Spicy · 20 min · Normal meal · No restriction · Minimal shopping
        </p>
        <p className="mt-3 font-display text-lg">
          → Output: 🌶️ Spicy Egg Fried Rice · 94% match · 18 min · Easy · ₹40
        </p>
      </div>
    </article>
  );
}

/* ─────────────────────────── PAGE 7: IMPACT ─────────────────────────── */
function ImpactPage() {
  return (
    <article>
      <SectionHeader icon={TrendingUp} eyebrow="06 — Outcomes" title="Impact & Future" />

      <h3 className="mt-6 font-display text-xl font-semibold text-forest-800">Projected impact</h3>
      <div className="mt-4 grid sm:grid-cols-3 gap-3">
        {[
          { stat: '40%', label: 'less household food waste', icon: Recycle },
          { stat: '30%', label: 'lower weekly grocery spend', icon: Wallet },
          { stat: '20 min', label: 'saved per day on meal decisions', icon: Clock },
        ].map((s) => (
          <div key={s.label} className="card p-5 text-center">
            <s.icon className="w-6 h-6 mx-auto text-forest-500" />
            <p className="font-display text-3xl font-semibold text-forest-800 mt-2">{s.stat}</p>
            <p className="text-xs text-forest-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-forest-400 mt-2">Projections based on industry food-waste research and pilot usage assumptions.</p>

      <h3 className="mt-10 font-display text-xl font-semibold text-forest-800">What makes this different</h3>
      <div className="mt-4 space-y-2.5">
        {[
          'Starts from what you have, not what you want',
          'Six cooperating AI agents, not a single prompt',
          'Waste reduction built into the recommendation logic',
          'Feasibility validation before showing any recipe',
          'Cooking Mode that actually helps you cook, hands-free',
          'Honest about missing ingredients — with substitutions, not silence',
        ].map((p) => (
          <div key={p} className="flex items-start gap-2.5 text-forest-700">
            <CheckCircle2 className="w-5 h-5 text-forest-500 mt-0.5 shrink-0" />
            <p className="text-sm">{p}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-10 font-display text-xl font-semibold text-forest-800">Roadmap</h3>
      <div className="mt-4 space-y-3">
        {[
          { phase: 'Now', items: ['Mock agent pipeline & full UI', 'Fridge scanner with simulated CV', 'Session-stored pantry & saved recipes'], done: true },
          { phase: 'Next', items: ['Connect real LLM for recipe generation', 'Integrate computer vision API for fridge scanning', 'Supabase auth & persistent pantry storage'], done: false },
          { phase: 'Later', items: ['Voice-guided cooking mode', 'Nutritional scoring & meal planning', 'Grocery integration for missing ingredients', 'Community recipe sharing'], done: false },
        ].map((r) => (
          <div key={r.phase} className="card p-5">
            <div className="flex items-center gap-2 mb-2">
              <span className={cn('text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded-full', r.done ? 'bg-forest-500 text-white' : 'bg-amber-100 text-amber-700')}>
                {r.phase}
              </span>
            </div>
            <ul className="space-y-1.5">
              {r.items.map((it) => (
                <li key={it} className="flex items-center gap-2 text-sm text-forest-600">
                  {r.done ? <Check className="w-4 h-4 text-forest-500" /> : <Rocket className="w-4 h-4 text-amber-500" />}
                  {it}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-3xl bg-forest-500 text-white p-8 sm:p-10 text-center">
        <Users className="w-8 h-8 mx-auto" />
        <h3 className="mt-3 font-display text-2xl font-semibold">Built for the way people actually cook.</h3>
        <p className="mt-2 text-cream-50/80 max-w-md mx-auto">
          ChefMate AI meets people where they are — in front of an open fridge — and turns what they have into what they crave.
        </p>
      </div>
    </article>
  );
}

/* ─────────────────────────── Shared ─────────────────────────── */
function SectionHeader({ icon: Icon, eyebrow, title }: { icon: typeof Sparkles; eyebrow: string; title: string }) {
  return (
    <div>
      <span className="inline-flex items-center gap-2 rounded-full bg-forest-50 text-forest-700 px-3.5 py-1.5 text-xs font-medium border border-forest-100">
        <Icon className="w-3.5 h-3.5" /> {eyebrow}
      </span>
      <h2 className="mt-4 font-display text-3xl sm:text-4xl font-semibold text-forest-900">{title}</h2>
    </div>
  );
}
