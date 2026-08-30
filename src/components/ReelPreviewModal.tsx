import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { useRouter } from '@/router/Router';
import {
  X,
  ExternalLink,
  Flame,
  Clock,
  Sparkles,
  BookOpen,
  Utensils,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  ListOrdered,
  Plus,
  Copy,
  Check,
  Lightbulb,
  AlertCircle,
  Heart,
  Share2,
  Eye,
  Music,
  ChefHat,
  ArrowLeft,
} from 'lucide-react';

export const ReelPreviewModal: React.FC = () => {
  const {
    activeReelModal,
    setActiveReelModal,
    addIngredient,
    addLoggedMeal,
    selectedIngredients,
  } = useApp();
  const { navigate } = useRouter();

  const [activeTab, setActiveTab] = useState<'recipe' | 'cookalong' | 'social'>('recipe');
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [cookAlongStepIndex, setCookAlongStepIndex] = useState<number>(0);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [loggedToTracker, setLoggedToTracker] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  // Interactive step timer
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  useEffect(() => {
    if (activeReelModal) {
      setActiveTab('recipe');
      setCompletedSteps([]);
      setCookAlongStepIndex(0);
      setTimerRunning(false);
      setTimerSeconds(0);
      setLoggedToTracker(false);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
    }
  }, [activeReelModal]);

  useEffect(() => {
    let interval: any = null;
    if (timerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0) {
      setTimerRunning(false);
    }
    return () => clearInterval(interval);
  }, [timerRunning, timerSeconds]);

  if (!activeReelModal) return null;

  const isInstagram = activeReelModal.platform === 'instagram';
  const steps = activeReelModal.steps || [];
  const ingredientItems = activeReelModal.ingredientItems || [];
  const currentCookStep = steps[cookAlongStepIndex];

  const handleOpenSocialReel = () => {
    window.open(activeReelModal.reelUrl, '_blank', 'noopener,noreferrer');
  };

  const handleToggleStep = (stepNum: number) => {
    setCompletedSteps((prev) =>
      prev.includes(stepNum) ? prev.filter((s) => s !== stepNum) : [...prev, stepNum]
    );
  };

  const handleCopyRecipe = () => {
    const text =
      `🍳 ${activeReelModal.title}\nBy ${activeReelModal.creatorName} (${activeReelModal.creatorHandle})\n\n` +
      `⏱️ Prep: ${activeReelModal.prepTime} | Cook: ${activeReelModal.cookTime || '5 min'} | Cal: ${activeReelModal.calories} kcal\n\n` +
      `🛒 INGREDIENTS:\n` +
      (ingredientItems.length > 0
        ? ingredientItems.map((i) => `• ${i.name} (${i.amount})`).join('\n')
        : activeReelModal.ingredients.map((i) => `• ${i}`).join('\n')) +
      `\n\n📝 STEP-BY-STEP PROCEDURE:\n` +
      steps.map((s) => `${s.stepNumber}. ${s.title}: ${s.instruction}`).join('\n\n') +
      `\n\nWatch Reel: ${activeReelModal.reelUrl}`;

    navigator.clipboard.writeText(text);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleAddAllIngredients = () => {
    activeReelModal.ingredients.forEach((ing) => addIngredient(ing));
  };

  const handleLogMeal = () => {
    addLoggedMeal({
      name: activeReelModal.title,
      emoji: '🔥',
      mealCategory: 'dinner',
      servings: 1,
      calories: activeReelModal.calories,
      protein: activeReelModal.protein,
      carbs: activeReelModal.carbs || 35,
      fat: activeReelModal.fat || 12,
      fiber: 3,
      sourceType: 'recipe',
      recipeId: activeReelModal.id,
    });
    setLoggedToTracker(true);
    setTimeout(() => setLoggedToTracker(false), 3000);
  };

  const handleSpeakStep = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const startQuickTimer = (durationStr?: string) => {
    let seconds = 120;
    if (durationStr) {
      if (durationStr.includes('min')) {
        const mins = parseInt(durationStr, 10);
        if (!isNaN(mins)) seconds = mins * 60;
      } else if (durationStr.includes('sec')) {
        const secs = parseInt(durationStr, 10);
        if (!isNaN(secs)) seconds = secs;
      }
    }
    setTimerSeconds(seconds);
    setTimerRunning(true);
  };

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-forest-900/60 backdrop-blur-sm animate-fade-in">
      <div
        className="relative w-full max-w-4xl bg-cream-50 rounded-3xl shadow-lift border border-forest-100 overflow-hidden max-h-[92vh] flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        {/* HEADER BAR */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-forest-100 bg-white/90 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-2xl flex items-center justify-center font-bold text-white shadow-soft flex-shrink-0 ${
                isInstagram
                  ? 'bg-gradient-to-tr from-amber-500 via-clay-400 to-purple-600'
                  : 'bg-blue-600'
              }`}
            >
              <span className="text-xs font-black">{isInstagram ? 'IG' : 'FB'}</span>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-600 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                  <span>#{activeReelModal.trendingRank} Viral Trend</span>
                </span>
                <span className="text-xs text-forest-500 font-medium">• {activeReelModal.creatorHandle}</span>
              </div>
              <h2 className="text-base sm:text-lg font-display font-semibold text-forest-900 line-clamp-1">
                {activeReelModal.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleOpenSocialReel}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-white shadow-soft transition-all hover:opacity-90 active:scale-95 ${
                isInstagram
                  ? 'bg-gradient-to-r from-purple-600 via-clay-400 to-amber-500'
                  : 'bg-blue-600'
              }`}
            >
              <span>Watch Reel</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => setActiveReelModal(null)}
              className="p-2 rounded-full text-forest-400 hover:text-forest-800 hover:bg-forest-50 transition"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* TABS */}
        <div className="flex items-center justify-between px-6 pt-3 pb-2 bg-cream-100/70 border-b border-forest-100 gap-2 overflow-x-auto">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setActiveTab('recipe')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition ${
                activeTab === 'recipe'
                  ? 'bg-forest-500 text-white shadow-soft'
                  : 'text-forest-600 hover:text-forest-900 hover:bg-forest-50'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Procedure ({steps.length} Steps)</span>
            </button>

            <button
              onClick={() => setActiveTab('cookalong')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition ${
                activeTab === 'cookalong'
                  ? 'bg-forest-500 text-white shadow-soft'
                  : 'text-forest-600 hover:text-forest-900 hover:bg-forest-50'
              }`}
            >
              <Utensils className="w-4 h-4" />
              <span>Interactive Cook-Along</span>
            </button>

            <button
              onClick={() => setActiveTab('social')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition ${
                activeTab === 'social'
                  ? 'bg-forest-500 text-white shadow-soft'
                  : 'text-forest-600 hover:text-forest-900 hover:bg-forest-50'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>Reel & Stats</span>
            </button>
          </div>

          <button
            onClick={handleCopyRecipe}
            className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-full border border-forest-200 bg-white hover:bg-forest-50 text-forest-700 text-xs font-medium transition shadow-soft"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-forest-500" /> : <Copy className="w-3.5 h-3.5 text-forest-400" />}
            <span>{copiedLink ? 'Copied Recipe!' : 'Copy'}</span>
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'recipe' && (
            <div className="space-y-6 animate-fade-up">
              {/* Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="card p-3 text-center">
                  <span className="text-[10px] font-semibold text-forest-400 uppercase tracking-wide block">Prep</span>
                  <strong className="text-sm font-semibold text-forest-900 mt-0.5 block">{activeReelModal.prepTime}</strong>
                </div>
                <div className="card p-3 text-center">
                  <span className="text-[10px] font-semibold text-forest-400 uppercase tracking-wide block">Cook</span>
                  <strong className="text-sm font-semibold text-forest-900 mt-0.5 block">{activeReelModal.cookTime || '5 mins'}</strong>
                </div>
                <div className="card p-3 text-center">
                  <span className="text-[10px] font-semibold text-forest-400 uppercase tracking-wide block">Calories</span>
                  <strong className="text-sm font-semibold text-forest-900 mt-0.5 block">{activeReelModal.calories} kcal</strong>
                </div>
                <div className="card p-3 bg-forest-50/70 border-forest-200 text-center">
                  <span className="text-[10px] font-semibold text-forest-600 uppercase tracking-wide block">Protein</span>
                  <strong className="text-sm font-semibold text-forest-700 mt-0.5 block">{activeReelModal.protein}g</strong>
                </div>
                <div className="card p-3 bg-amber-50/70 border-amber-200 text-center col-span-2 sm:col-span-1">
                  <span className="text-[10px] font-semibold text-amber-700 uppercase tracking-wide block">Skill</span>
                  <strong className="text-sm font-semibold text-amber-800 mt-0.5 block">{activeReelModal.difficulty}</strong>
                </div>
              </div>

              {/* Chef Secret Hack */}
              {activeReelModal.chefSecret && (
                <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-start gap-3 text-xs sm:text-sm text-forest-900">
                  <Lightbulb className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-semibold text-amber-900 block mb-0.5">The Viral Secret:</strong>
                    <p className="text-forest-700 leading-relaxed">{activeReelModal.chefSecret}</p>
                  </div>
                </div>
              )}

              {/* Ingredients */}
              <div className="card p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-forest-100">
                  <h3 className="font-display font-semibold text-base text-forest-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-forest-500" />
                    <span>Ingredients &amp; Measurements ({ingredientItems.length || activeReelModal.ingredients.length} items)</span>
                  </h3>
                  <button
                    onClick={handleAddAllIngredients}
                    className="text-xs font-semibold text-forest-600 hover:text-forest-800 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add All to Cooking List</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ingredientItems.map((item, idx) => {
                    const isInPantry = selectedIngredients.some(
                      (s) =>
                        s.toLowerCase().includes(item.name.toLowerCase()) ||
                        item.name.toLowerCase().includes(s.toLowerCase())
                    );

                    return (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-2xl border transition-colors flex items-start justify-between gap-3 ${
                          isInPantry ? 'bg-forest-50/80 border-forest-200' : 'bg-white border-forest-100'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-forest-900">{item.name}</span>
                            {isInPantry && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-forest-100 text-forest-700 flex items-center gap-0.5">
                                <Check className="w-2.5 h-2.5" /> In Pantry
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-medium text-forest-600">{item.amount}</p>
                          {item.pantrySub && (
                            <p className="text-[11px] text-forest-500">
                              <span className="font-medium text-forest-600">Sub:</span> {item.pantrySub}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Step by Step Instructions */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-semibold text-lg text-forest-900 flex items-center gap-2">
                    <ListOrdered className="w-5 h-5 text-forest-500" />
                    <span>Step-by-Step Cooking Guide</span>
                  </h3>
                  <span className="text-xs text-forest-500">
                    {completedSteps.length} of {steps.length} completed
                  </span>
                </div>

                <div className="space-y-3">
                  {steps.map((step) => {
                    const isDone = completedSteps.includes(step.stepNumber);
                    return (
                      <div
                        key={step.stepNumber}
                        className={`card p-5 transition-all ${
                          isDone ? 'opacity-70 bg-forest-50/40' : 'hover:border-forest-300'
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <button
                            onClick={() => handleToggleStep(step.stepNumber)}
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition flex-shrink-0 mt-0.5 ${
                              isDone
                                ? 'bg-forest-500 text-white shadow-soft'
                                : 'bg-forest-100 text-forest-800 hover:bg-forest-200'
                            }`}
                          >
                            {isDone ? <Check className="w-4 h-4 stroke-[3]" /> : step.stepNumber}
                          </button>

                          <div className="flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h4 className={`font-semibold text-sm sm:text-base ${isDone ? 'line-through text-forest-400' : 'text-forest-900'}`}>
                                {step.title}
                              </h4>

                              <div className="flex items-center gap-2">
                                {step.duration && (
                                  <button
                                    onClick={() => startQuickTimer(step.duration)}
                                    className="px-2.5 py-1 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-800 text-xs font-semibold flex items-center gap-1 transition"
                                  >
                                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                                    <span>{step.duration}</span>
                                  </button>
                                )}

                                <button
                                  onClick={() => handleSpeakStep(`${step.title}. ${step.instruction}`)}
                                  className="p-1 rounded-full text-forest-400 hover:text-forest-700 hover:bg-forest-100 transition"
                                  title="Read aloud"
                                >
                                  <Volume2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            <p className="text-xs sm:text-sm text-forest-700 leading-relaxed">
                              {step.instruction}
                            </p>

                            {step.tip && (
                              <div className="p-3 rounded-xl bg-forest-50 border border-forest-100 text-xs text-forest-700 flex items-start gap-2">
                                <span className="font-semibold text-forest-800">💡 Tip:</span>
                                <span>{step.tip}</span>
                              </div>
                            )}

                            {step.warning && (
                              <div className="p-3 rounded-xl bg-clay-50 border border-clay-100 text-xs text-clay-500 flex items-start gap-2">
                                <AlertCircle className="w-3.5 h-3.5 text-clay-400 flex-shrink-0 mt-0.5" />
                                <span>{step.warning}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Log Meal Banner */}
              <div className="card p-5 bg-gradient-to-r from-forest-800 to-forest-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-forest-500/30 text-forest-200">
                      Nutrition Tracker
                    </span>
                    <span className="text-xs text-forest-200">{activeReelModal.calories} kcal • {activeReelModal.protein}g Protein</span>
                  </div>
                  <h4 className="text-sm font-semibold text-white mt-1">Made or ate this viral dish today?</h4>
                </div>

                <button
                  onClick={handleLogMeal}
                  className={`btn-primary ${
                    loggedToTracker ? 'bg-amber-400 text-forest-950' : 'bg-forest-500 text-white'
                  }`}
                >
                  <Flame className="w-4 h-4" />
                  <span>{loggedToTracker ? '✓ Logged to Daily Tracker!' : '+ Log Meal'}</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'cookalong' && (
            <div className="space-y-6 animate-fade-up">
              <div className="card p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between border-b border-forest-100 pb-4">
                  <span className="px-3 py-1 rounded-full bg-forest-500 text-white text-xs font-semibold uppercase">
                    Step {cookAlongStepIndex + 1} of {steps.length}
                  </span>

                  <button
                    onClick={() => currentCookStep && handleSpeakStep(`${currentCookStep.title}. ${currentCookStep.instruction}`)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition ${
                      isSpeaking ? 'bg-clay-100 text-clay-500 animate-pulse' : 'bg-forest-50 text-forest-700 hover:bg-forest-100'
                    }`}
                  >
                    {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-forest-500" />}
                    <span>{isSpeaking ? 'Stop Voice' : 'Read Aloud'}</span>
                  </button>
                </div>

                {currentCookStep && (
                  <div className="space-y-3 py-2">
                    <h3 className="text-2xl font-display font-semibold text-forest-900">
                      {currentCookStep.title}
                    </h3>
                    <p className="text-base text-forest-700 leading-relaxed">
                      {currentCookStep.instruction}
                    </p>

                    {currentCookStep.tip && (
                      <div className="p-4 rounded-2xl bg-forest-50 border border-forest-100 text-forest-800 text-sm flex items-start gap-2.5">
                        <Lightbulb className="w-5 h-5 text-forest-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <strong className="font-semibold text-forest-900 block">Chef Hack:</strong>
                          <span>{currentCookStep.tip}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Step Timer */}
                <div className="p-4 rounded-2xl bg-cream-100/80 border border-forest-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-700 flex items-center justify-center font-bold text-sm">
                      ⏱️
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-forest-400 uppercase tracking-wide block">Timer</span>
                      <strong className="text-xl font-bold text-forest-900 font-mono">
                        {formatSeconds(timerSeconds)}
                      </strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setTimerRunning(!timerRunning)}
                      disabled={timerSeconds === 0}
                      className={`btn-primary py-2 px-4 text-xs ${timerRunning ? 'bg-amber-500' : ''}`}
                    >
                      {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{timerRunning ? 'Pause' : 'Start'}</span>
                    </button>

                    <button
                      onClick={() => startQuickTimer(currentCookStep?.duration || '2 mins')}
                      className="px-3 py-2 rounded-xl bg-white border border-forest-200 text-forest-700 hover:bg-forest-50 text-xs font-semibold flex items-center gap-1 transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-forest-400" />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>

                {/* Step Controls */}
                <div className="flex items-center justify-between pt-4 border-t border-forest-100">
                  <button
                    onClick={() => setCookAlongStepIndex((prev) => Math.max(0, prev - 1))}
                    disabled={cookAlongStepIndex === 0}
                    className="btn-ghost disabled:opacity-30 text-xs sm:text-sm"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>

                  <button
                    onClick={() => {
                      if (currentCookStep) handleToggleStep(currentCookStep.stepNumber);
                      if (cookAlongStepIndex < steps.length - 1) {
                        setCookAlongStepIndex((prev) => prev + 1);
                      }
                    }}
                    className="btn-primary text-xs sm:text-sm"
                  >
                    <span>{cookAlongStepIndex === steps.length - 1 ? 'Finish & Mark Done 🎉' : 'Next Step →'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'social' && (
            <div className="space-y-6 animate-fade-up">
              <div className="relative rounded-3xl overflow-hidden aspect-video bg-forest-900 border border-forest-800 shadow-card group">
                <img
                  src={activeReelModal.thumbnail}
                  alt={activeReelModal.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-950/80 via-transparent to-transparent pointer-events-none" />

                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold text-white shadow-soft ${
                    isInstagram ? 'bg-gradient-to-r from-purple-600 via-clay-400 to-amber-500' : 'bg-blue-600'
                  }`}>
                    {isInstagram ? 'Instagram Reel' : 'Facebook Reel'}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-black/60 text-white text-xs font-medium flex items-center gap-1 backdrop-blur-sm">
                    <Eye className="w-3.5 h-3.5 text-forest-300" />
                    <span>{activeReelModal.viewsCount} views</span>
                  </span>
                </div>

                <button
                  onClick={handleOpenSocialReel}
                  className="absolute inset-0 flex items-center justify-center group-hover:bg-black/20 transition"
                >
                  <div className="px-5 py-3 rounded-full bg-white/95 text-forest-900 font-semibold text-sm flex items-center gap-2 shadow-lift group-hover:scale-105 transition">
                    <Play className="w-4 h-4 fill-forest-900" />
                    <span>Open in {isInstagram ? 'Instagram App' : 'Facebook'}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-forest-400" />
                  </div>
                </button>

                <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
                  <div className="flex items-center gap-2 text-xs text-cream-100/80">
                    <Music className="w-3.5 h-3.5 text-amber-400" />
                    <span className="truncate">{activeReelModal.viralAudio}</span>
                  </div>
                  <p className="text-sm font-semibold text-white">{activeReelModal.creatorName} ({activeReelModal.creatorHandle})</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl card text-center">
                <div>
                  <span className="text-xs text-forest-400 block">Likes</span>
                  <strong className="text-base font-semibold text-clay-400 flex items-center justify-center gap-1 mt-0.5">
                    <Heart className="w-4 h-4 fill-clay-400" />
                    <span>{activeReelModal.likesCount}</span>
                  </strong>
                </div>
                <div>
                  <span className="text-xs text-forest-400 block">Shares</span>
                  <strong className="text-base font-semibold text-forest-800 flex items-center justify-center gap-1 mt-0.5">
                    <Share2 className="w-4 h-4" />
                    <span>{activeReelModal.sharesCount}</span>
                  </strong>
                </div>
                <div>
                  <span className="text-xs text-forest-400 block">Views</span>
                  <strong className="text-base font-semibold text-forest-600 flex items-center justify-center gap-1 mt-0.5">
                    <Eye className="w-4 h-4" />
                    <span>{activeReelModal.viewsCount}</span>
                  </strong>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER ACTION BAR */}
        <div className="p-4 sm:p-5 bg-cream-100/60 border-t border-forest-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-forest-600">
            <span className="w-2 h-2 rounded-full bg-forest-500" />
            <span>Ready to cook or transfer ingredients into ChefMate</span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={() => {
                activeReelModal.ingredients.forEach((ing) => addIngredient(ing));
                setActiveReelModal(null);
                navigate('/results');
              }}
              className="btn-primary w-full sm:w-auto"
            >
              <ChefHat className="w-4 h-4" />
              <span>Cook with ChefMate</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ReelPreviewModal;
