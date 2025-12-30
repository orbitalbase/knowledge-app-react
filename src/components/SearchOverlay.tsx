import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Search as SearchIcon,
  Clock,
  Trash2,
  ArrowUpRight,
} from "lucide-react";
import type { Article } from "@knowledge-system/shared/knowledge";
import { useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { useListArticles, useSearchArticles } from "../hooks/useApi";

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
  isOpen,
  onClose,
}) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Article[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { recentSearches, addRecentSearch, clearRecentSearches } = useStore();

  // Fetch all articles for client-side filtering (or use search API)
  const { data: articlesData } = useListArticles({});
  const { data: searchData } = useSearchArticles(
    { query },
    { enabled: query.trim().length > 0 }
  );

  // Use API search results when available, otherwise use client-side filtering
  useEffect(() => {
    if (query.trim() === "") {
      setResults([]);
      setActiveIndex(-1);
      return;
    }

    // If API search returned results, use them
    if (searchData?.articles) {
      setResults(searchData.articles);
    } else {
      // Fallback to client-side filtering
      const allArticles = articlesData?.articles ?? [];
      const lowerQuery = query.toLowerCase();
      const filtered = allArticles.filter(
        (article) =>
          article.title.toLowerCase().includes(lowerQuery) ||
          article.tags.some((tag) => tag.toLowerCase().includes(lowerQuery)) ||
          article.excerpt.toLowerCase().includes(lowerQuery),
      );
      setResults(filtered);
    }
    setActiveIndex(-1);
  }, [query, searchData, articlesData]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      document.body.style.overflow = "auto";
      setQuery("");
      setResults([]);
      setActiveIndex(-1);
    }
  }, [isOpen]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();

    if (results.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && results[activeIndex]) {
        handleSelect(results[activeIndex]);
      } else if (results.length > 0) {
        handleSelect(results[0]); // Select first if none active
      }
    }
  };

  const handleSelect = (article: Article) => {
    addRecentSearch(query || article.title); // Save search
    onClose();
    navigate(`/article/${article.id}`);
  };

  const handleRecentClick = (term: string) => {
    setQuery(term);
    inputRef.current?.focus();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-white/98 dark:bg-black/98 backdrop-blur-xl z-[100] overflow-y-auto"
        onKeyDown={handleKeyDown}
      >
        <div className="max-w-3xl mx-auto px-6 py-12">
          <div className="flex justify-end mb-8">
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors text-black dark:text-white"
            >
              <X size={28} />
            </button>
          </div>

          <div className="relative mb-12">
            <input
              ref={inputRef}
              type="text"
              placeholder="Search for answers..."
              className="w-full text-4xl md:text-5xl font-display font-bold placeholder-gray-300 dark:placeholder-gray-700 border-b-2 border-gray-100 dark:border-gray-800 focus:border-black dark:focus:border-white outline-none py-4 bg-transparent transition-colors text-black dark:text-white"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <SearchIcon
              className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-300 dark:text-gray-700 pointer-events-none"
              size={40}
            />
          </div>

          <div className="space-y-8">
            {/* EMPTY STATE: Tags & Recent */}
            {query === "" && (
              <div className="grid md:grid-cols-2 gap-12">
                <div>
                  <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-400">
                    Trending Topics
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "Design",
                      "Engineering",
                      "React",
                      "Minimalism",
                      "Systems",
                      "ZK",
                    ].map((tag) => (
                      <button
                        key={tag}
                        onClick={() => setQuery(tag)}
                        className="px-3 py-1.5 text-sm border border-gray-200 dark:border-gray-800 rounded-lg hover:border-black dark:hover:border-white hover:bg-black dark:hover:bg-white hover:text-white dark:hover:text-black transition-all text-gray-600 dark:text-gray-400"
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                </div>

                {recentSearches.length > 0 && (
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                        Recent
                      </p>
                      <button
                        onClick={clearRecentSearches}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                    <ul className="space-y-1">
                      {recentSearches.map((term, idx) => (
                        <li key={idx}>
                          <button
                            onClick={() => handleRecentClick(term)}
                            className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 group text-left transition-colors"
                          >
                            <Clock
                              size={14}
                              className="text-gray-300 dark:text-gray-700 group-hover:text-black dark:group-hover:text-white"
                            />
                            <span className="text-sm font-medium text-gray-600 dark:text-gray-300 group-hover:text-black dark:group-hover:text-white">
                              {term}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* RESULTS STATE */}
            {results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-2"
              >
                <div className="flex justify-between items-center mb-4">
                  <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
                    {results.length} Matches
                  </p>
                  <span className="text-[10px] text-gray-400 font-mono hidden md:inline">
                    Use ↑ ↓ to navigate, Enter to select
                  </span>
                </div>

                {results.map((article, idx) => (
                  <button
                    key={article.id}
                    onClick={() => handleSelect(article)}
                    className={`w-full text-left group flex items-start justify-between p-4 rounded-xl border transition-all duration-200 ${
                      activeIndex === idx
                        ? "border-black dark:border-white bg-gray-50 dark:bg-gray-900 shadow-md transform scale-[1.01]"
                        : "border-transparent hover:bg-gray-50 dark:hover:bg-gray-900/50"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-md ${activeIndex === idx ? "bg-black text-white dark:bg-white dark:text-black" : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"}`}
                        >
                          {article.category}
                        </span>
                      </div>
                      <h4
                        className={`text-xl font-display font-bold ${activeIndex === idx ? "text-black dark:text-white" : "text-gray-800 dark:text-gray-200"}`}
                      >
                        {article.title}
                      </h4>
                    </div>
                    <ArrowUpRight
                      size={20}
                      className={`transition-opacity ${activeIndex === idx ? "opacity-100 text-black dark:text-white" : "opacity-0 text-gray-400"}`}
                    />
                  </button>
                ))}
              </motion.div>
            )}

            {/* NO RESULTS */}
            {query !== "" && results.length === 0 && (
              <div className="text-center py-20 text-gray-400">
                <p className="text-xl font-display font-bold text-black dark:text-white mb-2">
                  &ldquo;No matching knowledge found.&rdquo;
                </p>
                <p className="text-sm">
                  Try searching for broader topics like &ldquo;Design&rdquo; or &ldquo;Code&rdquo;.
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
