
import React from 'react';
import { ArticleCard } from '../components/ArticleCard';
import { ArrowRight, TrendingUp, Layers, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Category } from '@knowledge-system/shared/knowledge';
import { useListArticles, useListLearningPaths } from '../hooks/useApi';

const SectionHeader: React.FC<{ title: string; subtitle?: string; icon?: React.ReactNode }> = ({ title, subtitle, icon }) => (
    <div className="border-b-4 border-black dark:border-white pb-2 mb-10 flex flex-col md:flex-row md:justify-between md:items-end gap-2 transition-colors">
        <h2 className="text-4xl md:text-5xl font-display font-bold uppercase tracking-tighter leading-none dark:text-white flex items-center gap-3">
            {icon && <span className="text-accent-yellow">{icon}</span>}
            {title}
        </h2>
        {subtitle && <span className="text-sm font-mono text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">{subtitle}</span>}
    </div>
);

export const Home: React.FC = () => {
  const { user } = useStore();

  // Fetch articles from API
  const { data: articlesResponse, isLoading: articlesLoading, error: articlesError } = useListArticles({});
  const { data: pathsResponse, isLoading: pathsLoading, error: pathsError } = useListLearningPaths({});

  const articles = articlesResponse?.articles ?? [];
  const learningPaths = pathsResponse?.learningPaths ?? [];

  // Show loading state
  if (articlesLoading || pathsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-black dark:border-white"></div>
          <p className="mt-4 text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest">Loading Knowledge...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (articlesError || pathsError) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-display font-bold mb-4 dark:text-white">Connection Error</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Unable to connect to the knowledge server. Please make sure the backend is running on localhost:8080.</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-black dark:bg-white text-white dark:text-black px-6 py-3 font-bold uppercase tracking-widest hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Show empty state
  if (articles.length === 0 && learningPaths.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-display font-bold mb-4 dark:text-white">No Knowledge Found</h2>
          <p className="text-gray-500 dark:text-gray-400">The knowledge base appears to be empty. Try running the backend with the /seed command to generate sample data.</p>
        </div>
      </div>
    );
  }

  const heroArticle = articles.find(a => a.id === '1') || articles[0];
  const deepDives = articles.filter(a => a.category === Category.DEEP_DIVE && a.id !== heroArticle.id);
  const opinions = articles.filter(a => a.category === Category.OPINION);
  const news = articles.filter(a => (a.category === Category.NEWS || a.category === Category.CASE_STUDY || a.category === Category.QUICK_TIP) && !a.prerequisites);
  const sidebarArticles = news.slice(0, 6);

  // Recommendation Logic
  const recommendedArticles = user?.interests && user.interests.length > 0
    ? articles.filter(a =>
        a.id !== heroArticle.id &&
        a.tags.some(tag => user.interests.includes(tag))
      ).slice(0, 4)
    : [];

  return (
    <div className="space-y-20">
      
      {/* SECTION 0: PERSONALIZED RECOMMENDATIONS (If logged in & has interests) */}
      {user && recommendedArticles.length > 0 && (
          <section>
              <SectionHeader 
                title={`For ${user.name.split(' ')[0]}`} 
                subtitle="Curated based on your interests" 
                icon={<Sparkles size={40} className="fill-current" />}
              />
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {recommendedArticles.map(article => (
                      <ArticleCard key={article.id} article={article} variant="standard" className="text-sm" />
                  ))}
              </div>
          </section>
      )}

      {/* SECTION 1: HERO & LATEST */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-0 border-t border-black dark:border-gray-800">
        {/* Main Hero Story */}
        <div className="lg:col-span-8 lg:border-r border-black dark:border-gray-800 pt-12 lg:pr-12">
            <ArticleCard article={heroArticle} variant="hero" />
            
            <div className="mt-12 pt-12">
                 <div className="flex items-center gap-2 mb-8">
                    <div className="h-px bg-black dark:bg-white flex-1 transition-colors"></div>
                    <span className="text-sm font-bold uppercase tracking-widest px-4 dark:text-white">Latest Deep Dives</span>
                    <div className="h-px bg-black dark:bg-white flex-1 transition-colors"></div>
                 </div>
                 <div className="grid md:grid-cols-2 gap-12">
                    {deepDives.slice(0,2).map(article => (
                        <ArticleCard key={article.id} article={article} variant="standard" />
                    ))}
                 </div>
            </div>
        </div>

        {/* Sidebar: The Briefing */}
        <div className="lg:col-span-4 lg:pl-12 pt-12">
            <div className="sticky top-32">
                <div className="bg-black text-white dark:bg-white dark:text-black p-4 font-display font-bold text-xl uppercase tracking-tighter mb-8 flex items-center justify-between shadow-[4px_4px_0px_0px_#ccff00]">
                    <span>The Briefing</span>
                    <TrendingUp size={20} className="text-accent-yellow dark:text-black" />
                </div>
                <div className="flex flex-col border-t border-black dark:border-white transition-colors">
                    {sidebarArticles.map(article => (
                        <ArticleCard key={article.id} article={article} variant="compact" />
                    ))}
                </div>
                <button className="mt-8 w-full py-4 border-2 border-black dark:border-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all text-sm font-bold uppercase tracking-widest flex items-center justify-center gap-2 group shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] dark:text-white dark:hover:text-black">
                    View Archive <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </button>
            </div>
        </div>
      </section>

      {/* SECTION 2: LEARNING PATHS */}
      <section>
          <SectionHeader title="Syllabus" subtitle="Structured Learning Paths" />
          <div className="grid md:grid-cols-2 gap-8">
              {learningPaths.map(path => (
                  <Link to={`/path/${path.id}`} key={path.id} className="group block h-full">
                      <div className="border border-black dark:border-gray-700 p-8 h-full bg-white dark:bg-gray-900 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all duration-300 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.1)] hover:shadow-[12px_12px_0px_0px_#ccff00]">
                          <div className="flex justify-between items-start mb-6">
                             <div className="bg-accent-yellow text-black px-3 py-1 text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                                <Layers size={14} /> Curriculum
                             </div>
                             <span className="font-mono text-sm border border-gray-200 dark:border-gray-700 px-2 py-0.5 group-hover:border-gray-600 dark:group-hover:border-gray-300 dark:text-gray-300 dark:group-hover:text-black">{path.difficulty}</span>
                          </div>
                          <h3 className="text-4xl font-display font-bold mb-4 leading-none text-black dark:text-white group-hover:text-white dark:group-hover:text-black">{path.title}</h3>
                          <p className="font-serif text-gray-500 dark:text-gray-400 group-hover:text-gray-300 dark:group-hover:text-gray-600 mb-8">{path.description}</p>
                          <div className="flex items-center gap-4 text-sm font-bold uppercase tracking-widest pt-6 border-t border-gray-100 dark:border-gray-800 group-hover:border-gray-800 dark:group-hover:border-gray-200 dark:text-gray-300 dark:group-hover:text-black">
                             <span>{path.syllabus.length} Modules</span>
                             <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                             <span>{path.totalTime}</span>
                          </div>
                      </div>
                  </Link>
              ))}
          </div>
      </section>

      {/* SECTION 3: PERSPECTIVES */}
      <section className="bg-off-white dark:bg-black relative transition-colors">
        <div className="absolute inset-0 bg-gray-100 dark:bg-gray-800 -skew-y-1 z-0 transform scale-110 transition-colors"></div>
        <div className="relative z-10 py-12">
            <SectionHeader title="Opinion & Perspectives" subtitle="Unfiltered thoughts" />
            <div className="grid md:grid-cols-3 gap-6">
                {opinions.map(article => (
                    <ArticleCard key={article.id} article={article} variant="opinion" />
                ))}
            </div>
        </div>
      </section>

      {/* SECTION 4: NEWSLETTER */}
      <section className="border-t-4 border-black dark:border-white py-24 bg-accent-yellow/10 transition-colors">
        <div className="max-w-4xl mx-auto text-center px-6">
            <h3 className="text-6xl md:text-8xl font-display font-bold mb-8 tracking-tighter leading-[0.8] dark:text-white">
                Stay Smart.
            </h3>
            <p className="text-xl md:text-2xl font-serif text-gray-600 dark:text-gray-300 mb-12 max-w-xl mx-auto">
                Join 12,000+ designers getting high-signal updates every Sunday.
            </p>
            <div className="flex flex-col sm:flex-row gap-0 border-2 border-black dark:border-white p-2 bg-white dark:bg-black shadow-[12px_12px_0px_0px_#000] dark:shadow-[12px_12px_0px_0px_#fff]">
                <input 
                    type="email" 
                    placeholder="email@address.com" 
                    className="flex-1 px-6 py-4 outline-none text-xl font-medium placeholder-gray-300 dark:placeholder-gray-600 font-serif bg-transparent dark:text-white"
                />
                <button className="bg-black text-white dark:bg-white dark:text-black font-display font-bold text-xl px-10 py-4 hover:bg-accent-yellow hover:text-black dark:hover:bg-gray-200 transition-colors border-l-2 border-black dark:border-gray-200">
                    SUBSCRIBE
                </button>
            </div>
        </div>
      </section>
    </div>
  );
};
