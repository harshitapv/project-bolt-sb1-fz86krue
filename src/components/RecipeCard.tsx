import { useRouter } from '@/router/Router';
import { cn } from '@/utils/format';

interface MatchBadgeProps {
  score: number;
  className?: string;
}

export function MatchBadge({ score, className }: MatchBadgeProps) {
  const tone =
    score >= 90 ? 'bg-forest-500 text-white'
    : score >= 75 ? 'bg-amber-400 text-forest-900'
    : 'bg-clay-200 text-clay-500';
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold tracking-wide shadow-soft', tone, className)}>
      {score}% MATCH
    </span>
  );
}

interface RecipeCardProps {
  recipe: import('@/types').Recipe;
  onSave?: () => void;
  saved?: boolean;
  index?: number;
}

export default function RecipeCard({ recipe, onSave, saved, index = 0 }: RecipeCardProps) {
  const { navigate } = useRouter();
  return (
    <article
      className="card overflow-hidden group hover:shadow-lift transition-shadow duration-300 animate-fade-up"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="relative">
        <button onClick={() => navigate(`/recipe/${recipe.id}`)} className="block w-full" aria-label={`View ${recipe.name}`}>
          <img
            src={recipe.image}
            alt={recipe.name}
            loading="lazy"
            className="w-full h-48 sm:h-56 object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </button>
        <div className="absolute top-3 left-3">
          <MatchBadge score={recipe.matchScore} />
        </div>
        {onSave && (
          <button
            onClick={onSave}
            aria-label={saved ? 'Unsave recipe' : 'Save recipe'}
            className="absolute top-3 right-3 grid place-items-center w-9 h-9 rounded-full bg-white/90 backdrop-blur shadow-soft text-forest-600 hover:text-amber-500 transition"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
              <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
            </svg>
          </button>
        )}
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-forest-800 dark:text-cream-50 leading-tight">
            {recipe.emoji} {recipe.name}
          </h3>
        </div>

        <div className="flex flex-wrap gap-2 mt-2 text-xs text-forest-600">
          <span className="chip">⏱️ {recipe.timeMinutes} min</span>
          <span className="chip">👨‍🍳 {recipe.difficulty}</span>
          <span className="chip">₹{recipe.costEstimate}</span>
          <span className="chip">{recipe.mealType}</span>
        </div>

        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-forest-400 mb-1.5">Ingredients</p>
          <div className="flex flex-wrap gap-1.5">
            {recipe.ingredients.slice(0, 5).map((ing) => (
              <span key={ing.name} className={cn('inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full', ing.have ? 'bg-forest-50 text-forest-700' : 'bg-clay-50 text-clay-500')}>
                {ing.have ? '✓' : '○'} {ing.name}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-4 rounded-2xl bg-forest-50/70 p-3">
          <p className="text-xs font-semibold text-forest-700 mb-1">Uses what you already have</p>
          <ul className="space-y-1">
            {recipe.whyThisMatches.slice(0, 3).map((w) => (
              <li key={w} className="text-xs text-forest-600 flex items-start gap-1.5">
                <span className="text-forest-500 mt-0.5">✓</span> {w}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex gap-2 mt-4">
          <button onClick={() => navigate(`/recipe/${recipe.id}`)} className="btn-primary flex-1 text-sm">
            View Recipe
          </button>
          {onSave && (
            <button onClick={onSave} className={cn('btn-secondary text-sm', saved && 'bg-amber-50 border-amber-200 text-amber-600')}>
              {saved ? 'Saved' : 'Save'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
