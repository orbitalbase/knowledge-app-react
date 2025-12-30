import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArticleCard } from '../components/ArticleCard';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { useListArticles } from '../hooks/useApi';

export const TagPage: React.FC = () => {
  const { tag } = useParams<{ tag: string }>();

  // Fetch articles from API
  const { data: articlesData, isLoading, error } = useListArticles({});

  const articles = articlesData?.articles ?? [];
  const filteredArticles = articles.filter(a => a.tags.includes(tag || ''));

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-black dark:border-white"></div>
          <p className="mt-4 text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest">Loading Articles...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-display font-bold mb-4 dark:text-white">Connection Error</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Unable to connect to the knowledge server.</p>
          <Link
            to="/"
            className="inline-block bg-black dark:bg-white text-white dark:text-black px-6 py-3 font-bold uppercase tracking-widest hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors"
          >
            Back to Library
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-12">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-black mb-6 transition-colors">
            <ArrowLeft size={16} />
            Back home
        </Link>
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
        >
            <span className="text-sm font-bold uppercase tracking-widest text-gray-400">Topic</span>
            <h1 className="text-5xl md:text-7xl font-display font-bold mt-2">
            {tag}
            </h1>
        </motion.div>
      </div>

      <div className="grid md:grid-cols-2 gap-x-8 gap-y-12">
        {filteredArticles.length > 0 ? (
          filteredArticles.map(article => (
            <ArticleCard key={article.id} article={article} />
          ))
        ) : (
          <div className="col-span-2 py-12 text-center text-gray-500">
            No articles found for this topic.
          </div>
        )}
      </div>
    </div>
  );
};