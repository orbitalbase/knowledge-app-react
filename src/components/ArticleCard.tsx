import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Quote } from "lucide-react";
import type { Article } from "@knowledge-system/shared/knowledge";
import { Category } from "@knowledge-system/shared/knowledge";

// Helper to convert enum to display string
const categoryNames: Record<Category, string> = {
  [Category.UNSPECIFIED]: "Uncategorized",
  [Category.DEEP_DIVE]: "Deep Dive",
  [Category.QUICK_TIP]: "Quick Tip",
  [Category.OPINION]: "Opinion",
  [Category.NEWS]: "News",
  [Category.CASE_STUDY]: "Case Study",
  [Category.FUNDAMENTAL]: "Fundamental",
};

interface ArticleCardProps {
  article: Article;
  variant?: "hero" | "standard" | "compact" | "opinion";
  className?: string;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  variant = "standard",
  className = "",
}) => {
  const hasImage = !!article.imageUrl;

  // VARIANT: HERO (Main Feature) - Massive, Bold, Magazine Style
  if (variant === "hero") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className={`group relative grid md:grid-cols-12 border-b-2 border-black dark:border-gray-700 pb-12 ${className}`}
      >
        <div className="md:col-span-7 order-2 md:order-1 pr-0 md:pr-12 flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-6">
            <span className="bg-black text-white dark:bg-white dark:text-black text-xs font-bold uppercase tracking-widest px-2 py-1">
              {categoryNames[article.category]}
            </span>
            <span className="text-xs font-mono text-gray-500 dark:text-gray-400 uppercase">
              {article.date}
            </span>
          </div>
          <Link to={`/article/${article.id}`}>
            <h2 className="text-4xl sm:text-5xl md:text-7xl font-display font-bold mb-6 leading-[0.95] tracking-tight group-hover:text-gray-700 dark:group-hover:text-gray-300 dark:text-white transition-colors">
              {article.title}
            </h2>
          </Link>
          <p className="text-xl md:text-2xl font-serif text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
            {article.excerpt}
          </p>
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-widest border-b border-black dark:border-white pb-0.5 dark:text-white">
              By {article.author.name}
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs font-mono text-gray-500 dark:text-gray-400">
              {article.readTime}
            </span>
          </div>
        </div>

        {hasImage && (
          <div className="md:col-span-5 order-1 md:order-2 mb-6 md:mb-0">
            <Link
              to={`/article/${article.id}`}
              className="block overflow-hidden aspect-[4/5] relative border border-black dark:border-white"
            >
              <img
                src={article.imageUrl}
                alt={article.title}
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 ease-in-out"
              />
              <div className="absolute inset-0 bg-accent-yellow/0 group-hover:bg-accent-yellow/10 mix-blend-multiply transition-all" />
            </Link>
          </div>
        )}
      </motion.div>
    );
  }

  // VARIANT: COMPACT (Sidebar / Lists) - Ticker Style
  if (variant === "compact") {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className={`group border-b border-gray-200 dark:border-gray-800 py-5 last:border-0 ${className}`}
      >
        <div className="flex items-center gap-2 mb-2">
          <span
            className={`w-2 h-2 ${article.category === Category.NEWS ? "bg-red-500" : "bg-black dark:bg-white"} rounded-full`}
          ></span>
          <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
            {categoryNames[article.category]}
          </span>
        </div>
        <Link to={`/article/${article.id}`}>
          <h3 className="font-display font-bold text-lg leading-tight group-hover:underline decoration-2 underline-offset-2 mb-2 dark:text-white">
            {article.title}
          </h3>
        </Link>
        <div className="flex justify-between items-center mt-1">
          <span className="text-[10px] font-mono text-gray-400">
            {article.readTime}
          </span>
          <ArrowUpRight
            size={14}
            className="opacity-0 group-hover:opacity-100 transition-opacity dark:text-white"
          />
        </div>
      </motion.div>
    );
  }

  // VARIANT: OPINION (Quote focused) - Boxed
  if (variant === "opinion") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className={`group bg-white dark:bg-gray-900 p-8 border border-black dark:border-gray-700 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all duration-300 flex flex-col h-full ${className}`}
      >
        <div className="mb-6 text-accent-yellow">
          <Quote size={40} strokeWidth={1} className="fill-current" />
        </div>
        <Link to={`/article/${article.id}`} className="flex-1">
          <h3 className="font-display font-bold text-2xl md:text-3xl mb-4 leading-tight text-black dark:text-white group-hover:text-white dark:group-hover:text-black">
            {article.title}
          </h3>
        </Link>
        <div className="flex items-center gap-4 mt-6 pt-6 border-t border-gray-100 dark:border-gray-800 group-hover:border-gray-800 dark:group-hover:border-gray-200">
          <img
            src={article.author.avatar}
            alt={article.author.name}
            className="w-10 h-10 rounded-full grayscale border border-gray-200 group-hover:border-gray-600"
          />
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-black dark:text-white group-hover:text-white dark:group-hover:text-black">
              {article.author.name}
            </p>
            <p className="text-[10px] opacity-60 font-mono text-gray-500 dark:text-gray-400 group-hover:text-gray-400 dark:group-hover:text-gray-600">
              {article.author.role}
            </p>
          </div>
        </div>
      </motion.div>
    );
  }

  // VARIANT: STANDARD (Grid) - Clean
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className={`group flex flex-col h-full ${className}`}
    >
      {hasImage && (
        <Link
          to={`/article/${article.id}`}
          className="block overflow-hidden border border-black dark:border-white aspect-[3/2] mb-5 relative"
        >
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </Link>
      )}

      <div className="flex-1 flex flex-col">
        <div className="flex items-center gap-3 mb-3 border-b border-black/10 dark:border-white/10 pb-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-black dark:text-white">
            {categoryNames[article.category]}
          </span>
          <span className="text-[10px] font-mono text-gray-500 dark:text-gray-400 ml-auto">
            {article.readTime}
          </span>
        </div>

        <Link to={`/article/${article.id}`}>
          <h3 className="font-display font-bold text-2xl md:text-3xl mb-3 leading-[1.1] group-hover:underline decoration-2 underline-offset-4 dark:text-white">
            {article.title}
          </h3>
        </Link>

        <p className="text-gray-600 dark:text-gray-300 mb-4 text-base font-serif leading-relaxed line-clamp-3">
          {article.excerpt}
        </p>
      </div>
    </motion.div>
  );
};
