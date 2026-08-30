import { RouterProvider, useRouter, matchRoute } from '@/router/Router';
import { AppProvider } from '@/context/AppContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Home from '@/pages/Home';
import Discover from '@/pages/Discover';
import FoodSearch from '@/pages/FoodSearch';
import FoodAI from '@/pages/FoodAI';
import Gaming from '@/pages/Gaming';
import NutritionTracker from '@/pages/NutritionTracker';
import TrendingReels from '@/pages/TrendingReels';
import Onboarding from '@/pages/Onboarding';
import PreferencesPage from '@/pages/Preferences';
import Results from '@/pages/Results';
import RecipeDetail from '@/pages/RecipeDetail';
import Cook from '@/pages/Cook';
import Saved from '@/pages/Saved';
import CaseStudy from '@/pages/CaseStudy';
import ReelPreviewModal from '@/components/ReelPreviewModal';

function Routes() {
  const { path } = useRouter();

  let page;
  const recipeMatch = matchRoute('/recipe/:id', path);
  const cookMatch = matchRoute('/cook/:id', path);

  if (path === '/') page = <Home />;
  else if (path === '/search') page = <FoodSearch />;
  else if (path === '/discover') page = <Discover />;
  else if (path === '/food-ai') page = <FoodAI />;
  else if (path === '/gaming') page = <Gaming />;
  else if (path === '/nutrition') page = <NutritionTracker />;
  else if (path === '/trends') page = <TrendingReels />;
  else if (path === '/onboarding') page = <Onboarding />;
  else if (path === '/preferences') page = <PreferencesPage />;
  else if (path === '/results') page = <Results />;
  else if (recipeMatch) page = <RecipeDetail id={recipeMatch.id} />;
  else if (cookMatch) page = <Cook id={cookMatch.id} />;
  else if (path === '/saved') page = <Saved />;
  else if (path === '/case-study') page = <CaseStudy />;
  else page = <NotFound />;

  const bare = cookMatch !== null || path === '/case-study';

  return (
    <div className="min-h-screen flex flex-col bg-cream-50 dark:bg-forest-950 text-forest-900 dark:text-cream-50 font-sans selection:bg-forest-100 selection:text-forest-800 transition-colors duration-200">
      {!bare && <Navbar />}
      <main className="flex-1">
        {page}
      </main>
      {!bare && <Footer />}
      <ReelPreviewModal />
    </div>
  );
}

function NotFound() {
  const { navigate } = useRouter();
  return (
    <div className="container-max section-pad py-24 text-center">
      <div className="text-6xl">🍽️</div>
      <h1 className="mt-4 font-display text-3xl font-semibold text-forest-900">Page not found</h1>
      <p className="text-forest-500 mt-2">That recipe fell off the stove.</p>
      <button onClick={() => navigate('/')} className="btn-primary mt-6">
        Back to Home
      </button>
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AppProvider>
        <Routes />
      </AppProvider>
    </RouterProvider>
  );
}
