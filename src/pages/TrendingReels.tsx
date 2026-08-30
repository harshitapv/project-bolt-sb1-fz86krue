import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useRouter } from '@/router/Router';
import { TRENDING_REELS_DATABASE } from '@/data/trendingReelsData';
import type { TrendingReel } from '@/types';
import {
  Flame,
  Eye,
  Heart,
  Share2,
  ExternalLink,
  Sparkles,
  ChefHat,
  Clock,
  Play,
  Filter,
  Check,
} from 'lucide-react';

export default function TrendingReels() {
  const { setActiveReelModal, addIngredient, selectedIngredients } = useApp();
  const { navigate } = useRouter();

  const [platformFilter, setPlatformFilter] = useState<'all' | 'instagram' | 'facebook'>('all');
  const [tagFilter, setTagFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const tags = ['All', 'High Protein', '10-Minute', 'Cheesy', 'Egg Hack', 'Budget Friendly', 'Spicy'];

  const filteredReels = TRENDING_REELS_DATABASE.filter((reel) => {
    if (platformFilter !== 'all' && reel.platform !== platformFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matches =
        reel.title.toLowerCase().includes(q) ||
        reel.description.toLowerCase().includes(q) ||
        reel.ingredients.some((i) => i.toLowerCase().includes(q));
      if (!matches) return false;
    }
    if (tagFilter === 'All') return true;
    if (tagFilter === 'High Protein') return reel.protein >= 20;
    if (tagFilter === '10-Minute') {
      return reel.prepTime.includes('10') || reel.prepTime.includes('8') || reel.prepTime.includes('5');
    }
    return reel.tags.some((t) => t.toLowerCase().includes(tagFilter.toLowerCase()));
  });

  const handleMakeRecipe = (e: React.MouseEvent, reel: TrendingReel) => {
    e.stopPropagation();
    reel.ingredients.forEach((ing) => addIngredient(ing));
    navigate('/results');
  };

  return (
    <div className="container-max section-pad py-10 sm:py-14 space-y-10">
      {/* HEADER BANNER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-forest-100 animate-fade-up">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-amber-100 text-amber-800 flex items-center gap-1.5 shadow-soft">
              <Flame className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
              <span>Social Media Viral Trends</span>
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-forest-50 text-forest-700">
              Instagram &amp; Facebook Feeds
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-forest-900 dark:text-cream-50">
            Trending Viral Recipes
          </h1>
          <p className="mt-2 text-forest-600 text-base sm:text-lg max-w-2xl">
            Cook internet-famous recipes with step-by-step guidance, timers, and smart pantry substitutions.
          </p>
        </div>

        {/* Platform Selector Buttons */}
        <div className="flex items-center gap-2 self-start md:self-auto bg-cream-100 p-1.5 rounded-2xl border border-forest-100 shadow-soft">
          <button
            onClick={() => setPlatformFilter('all')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
              platformFilter === 'all'
                ? 'bg-forest-500 text-white shadow-soft'
                : 'text-forest-700 hover:text-forest-900'
            }`}
          >
            All Viral
          </button>
          <button
            onClick={() => setPlatformFilter('instagram')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
              platformFilter === 'instagram'
                ? 'bg-gradient-to-r from-purple-600 via-clay-400 to-amber-500 text-white shadow-soft'
                : 'text-forest-700 hover:text-forest-900'
            }`}
          >
            Instagram
          </button>
          <button
            onClick={() => setPlatformFilter('facebook')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
              platformFilter === 'facebook'
                ? 'bg-blue-600 text-white shadow-soft'
                : 'text-forest-700 hover:text-forest-900'
            }`}
          >
            Facebook
          </button>
        </div>
      </div>

      {/* FILTER CHIPS & SEARCH */}
      <div className="flex flex-wrap items-center justify-between gap-4 animate-fade-up" style={{ animationDelay: '80ms' }}>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
          <Filter className="w-4 h-4 text-forest-400 shrink-0" />
          {tags.map((tag) => (
            <button
              key={tag}
              onClick={() => setTagFilter(tag)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition shrink-0 ${
                tagFilter === tag
                  ? 'bg-forest-500 text-white shadow-soft'
                  : 'bg-white border border-forest-100 text-forest-700 hover:bg-forest-50'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search viral reels by ingredient or name..."
          className="px-4 py-2 rounded-full border border-forest-200 bg-white text-sm text-forest-800 focus:outline-none focus:border-forest-500 shadow-soft w-full sm:w-72"
        />
      </div>

      {/* REELS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-up" style={{ animationDelay: '140ms' }}>
        {filteredReels.map((reel) => {
          const isIg = reel.platform === 'instagram';
          const matchCount = reel.ingredients.filter((ing) =>
            selectedIngredients.some((s) => s.toLowerCase().includes(ing.toLowerCase()) || ing.toLowerCase().includes(s.toLowerCase()))
          ).length;

          return (
            <div
              key={reel.id}
              onClick={() => setActiveReelModal(reel)}
              className="card overflow-hidden group cursor-pointer flex flex-col hover:-translate-y-1 transition duration-300"
            >
              {/* THUMBNAIL */}
              <div className="relative aspect-video overflow-hidden bg-forest-900">
                <img
                  src={reel.thumbnail}
                  alt={reel.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-950/70 via-transparent to-transparent pointer-events-none" />

                {/* Platform & Views Badges */}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-white shadow-soft ${
                      isIg ? 'bg-gradient-to-r from-purple-600 via-clay-400 to-amber-500' : 'bg-blue-600'
                    }`}
                  >
                    {isIg ? 'Instagram' : 'Facebook'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-black/60 text-white backdrop-blur-sm flex items-center gap-1">
                    <Eye className="w-3 h-3 text-forest-300" /> {reel.viewsCount}
                  </span>
                </div>

                <div className="absolute top-3 right-3">
                  <span className="w-7 h-7 rounded-full bg-white/90 text-amber-600 flex items-center justify-center text-xs font-bold shadow-soft">
                    #{reel.trendingRank}
                  </span>
                </div>

                <div className="absolute inset-0 grid place-items-center opacity-0 group-hover:opacity-100 transition duration-300 bg-black/20">
                  <span className="w-12 h-12 rounded-full bg-white/90 text-forest-900 grid place-items-center shadow-lift group-hover:scale-110 transition">
                    <Play className="w-5 h-5 fill-forest-900 ml-0.5" />
                  </span>
                </div>

                <div className="absolute bottom-3 left-3 right-3 text-white flex items-center justify-between text-xs">
                  <span className="font-medium truncate">{reel.creatorHandle}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-amber-400" /> {reel.prepTime}
                  </span>
                </div>
              </div>

              {/* CARD BODY */}
              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-forest-900 group-hover:text-forest-600 transition line-clamp-1">
                    {reel.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-forest-600 line-clamp-2 leading-relaxed">
                    {reel.description}
                  </p>
                </div>

                {/* INGREDIENTS PREVIEW */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-forest-500 uppercase tracking-wide text-[10px]">Key Ingredients</span>
                    {selectedIngredients.length > 0 && (
                      <span className="text-forest-600 font-medium">
                        {matchCount}/{reel.ingredients.length} in pantry
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {reel.ingredients.slice(0, 4).map((ing) => (
                      <span
                        key={ing}
                        className="px-2 py-0.5 rounded-full text-[11px] bg-forest-50 text-forest-700 border border-forest-100"
                      >
                        {ing}
                      </span>
                    ))}
                    {reel.ingredients.length > 4 && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] bg-cream-100 text-forest-500">
                        +{reel.ingredients.length - 4} more
                      </span>
                    )}
                  </div>
                </div>

                {/* FOOTER STATS & BUTTON */}
                <div className="pt-3 border-t border-forest-100 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 text-xs text-forest-500">
                    <span className="flex items-center gap-1 font-medium">
                      <Heart className="w-3.5 h-3.5 text-clay-400" /> {reel.likesCount}
                    </span>
                    <span className="flex items-center gap-1 font-medium">
                      <Share2 className="w-3.5 h-3.5" /> {reel.sharesCount}
                    </span>
                  </div>

                  <button
                    onClick={(e) => handleMakeRecipe(e, reel)}
                    className="btn-secondary py-1.5 px-3 text-xs flex items-center gap-1"
                  >
                    <ChefHat className="w-3.5 h-3.5" />
                    <span>Cook</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
