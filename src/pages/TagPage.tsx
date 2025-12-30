import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { articles } from '../data';
import { ArticleCard } from '../components/ArticleCard';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export const TagPage: React.FC = () => {
  const { tag } = useParams<{ tag: string }>();
  const filteredArticles = articles.filter(a => a.tags.includes(tag || ''));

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