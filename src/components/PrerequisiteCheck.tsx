import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle,
  ChevronDown,
  Layers,
  ArrowRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Article } from "@knowledge-system/shared/knowledge";
import { useStore } from "../context/StoreContext";

interface PrerequisiteCheckProps {
  currentArticle: Article;
  allArticles: Article[];
}

export const PrerequisiteCheck: React.FC<PrerequisiteCheckProps> = ({
  currentArticle,
  allArticles,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { hasRead } = useStore();

  if (
    !currentArticle.prerequisites ||
    currentArticle.prerequisites.length === 0
  )
    return null;

  const prereqs = currentArticle.prerequisites
    .map((id) => allArticles.find((a) => a.id === id))
    .filter(Boolean) as Article[];

  // Analysis Logic
  const completedCount = prereqs.filter((p) => hasRead(p.id)).length;
  const totalCount = prereqs.length;
  const isAllRead = completedCount === totalCount;
  const isHighDensity = totalCount > 4; // Threshold for switching UI modes

  // COLLAPSED STATE (The "Status Bar")
  const renderSummary = () => (
    <button
      onClick={() => setIsOpen(!isOpen)}
      className={`w-full flex items-center justify-between p-4 transition-colors border-b ${
        isOpen
          ? "bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800"
          : "bg-white dark:bg-black hover:bg-gray-50 dark:hover:bg-gray-900 border-gray-100 dark:border-gray-800"
      }`}
    >
      <div className="flex items-center gap-4">
        {/* Icon Indicator */}
        <div
          className={`p-2 rounded-full shrink-0 ${isAllRead ? "bg-green-100 dark:bg-green-900/30" : "bg-yellow-100 dark:bg-yellow-900/30"}`}
        >
          {isAllRead ? (
            <CheckCircle
              size={20}
              className="text-green-700 dark:text-green-400"
            />
          ) : (
            <Layers
              size={20}
              className="text-yellow-700 dark:text-yellow-400"
            />
          )}
        </div>

        <div className="text-left">
          <h3 className="font-display font-bold text-sm uppercase tracking-widest text-black dark:text-white">
            {isAllRead ? "Foundation Secure" : "Incoming Knowledge Check"}
          </h3>
          <div className="flex items-center gap-2 mt-1">
            {/* Mini Progress Bar */}
            <div className="w-24 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className={`h-full ${isAllRead ? "bg-green-500" : "bg-yellow-500"}`}
                style={{ width: `${(completedCount / totalCount) * 100}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-serif">
              {completedCount}/{totalCount} Concepts Mastered
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs font-bold uppercase text-gray-400 hidden sm:inline">
          {isOpen ? "Close" : "View Requirements"}
        </span>
        <ChevronDown
          className={`transition-transform duration-300 text-black dark:text-white ${isOpen ? "rotate-180" : ""}`}
        />
      </div>
    </button>
  );

  return (
    <div className="mb-12 border border-black dark:border-gray-700 relative overflow-hidden group bg-off-white dark:bg-black transition-colors rounded-sm">
      {renderSummary()}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-gray-50/50 dark:bg-gray-900/50"
          >
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <p className="font-serif text-gray-600 dark:text-gray-300 max-w-xl text-sm leading-relaxed">
                  This is an <strong>{currentArticle.difficulty}</strong> level
                  text.
                  {isAllRead
                    ? " You have read all recommended prerequisites, but a refresher never hurts."
                    : " To optimize your learning, we recommend reviewing the missing concepts below."}
                </p>
              </div>

              {/* High Density Grid Layout */}
              <div
                className={`grid gap-4 ${isHighDensity ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1 md:grid-cols-2"}`}
              >
                {prereqs.map((article) => {
                  const isRead = hasRead(article.id);
                  return (
                    <Link
                      key={article.id}
                      to={`/article/${article.id}`}
                      className="group/item flex flex-col h-full bg-white dark:bg-black border border-gray-200 dark:border-gray-800 p-4 hover:border-black dark:hover:border-white transition-all hover:shadow-md relative"
                    >
                      {/* Status Indicator */}
                      <div className="flex justify-between items-start mb-2">
                        <span
                          className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${isRead ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300" : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"}`}
                        >
                          {isRead ? "Mastered" : "Recommended"}
                        </span>
                        <span className="text-[9px] font-mono text-gray-400">
                          {article.readTime}
                        </span>
                      </div>

                      <h4 className="font-bold font-display text-sm leading-tight group-hover/item:underline decoration-1 underline-offset-2 text-black dark:text-white mb-2">
                        {article.title}
                      </h4>

                      <div className="mt-auto pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center gap-1 text-[10px] text-gray-500 font-bold uppercase tracking-widest group-hover/item:text-black dark:group-hover/item:text-white">
                        View Concept <ArrowRight size={10} />
                      </div>

                      {/* Visual checkmark overlay for read items */}
                      {isRead && (
                        <div className="absolute top-2 right-2 text-green-500 opacity-20 group-hover/item:opacity-100 transition-opacity">
                          <CheckCircle size={16} />
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
