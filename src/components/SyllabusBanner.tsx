import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, CheckCircle, Layers, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { LearningPath, SyllabusNode } from "@knowledge-system/shared/learning-path";
import type { Article } from "@knowledge-system/shared/knowledge";

interface SyllabusBannerProps {
  path: LearningPath;
  currentArticleId: string;
  isDismissed: boolean;
  onDismiss: () => void;
  allArticles: Article[];
}

const flattenSyllabus = (nodes: SyllabusNode[]): SyllabusNode[] => {
  let flat: SyllabusNode[] = [];
  nodes.forEach((node) => {
    flat.push(node);
    if (node.children) {
      flat = flat.concat(flattenSyllabus(node.children));
    }
  });
  return flat;
};

export const SyllabusBanner: React.FC<SyllabusBannerProps> = ({
  path,
  currentArticleId,
  isDismissed,
  onDismiss,
  allArticles,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  if (isDismissed) return null;

  const flatNodes = flattenSyllabus(path.syllabus);
  const currentNodeIndex = flatNodes.findIndex((node) =>
    node.curatedArticleIds.includes(currentArticleId),
  );
  const progress = Math.round(
    ((currentNodeIndex + 1) / flatNodes.length) * 100,
  );

  return (
    <div className="border-b border-black bg-black text-white relative z-10">
      <div className="max-w-7xl mx-auto flex items-stretch">
        {/* Main Clickable Area */}
        <div
          onClick={() => setIsOpen(!isOpen)}
          className="flex-1 px-6 py-3 cursor-pointer flex items-center justify-between group hover:bg-gray-900 transition-colors"
        >
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-accent-yellow text-xs font-bold uppercase tracking-widest">
              <Layers size={14} />
              <span className="hidden sm:inline">Current Syllabus</span>
            </div>
            <div className="h-4 w-px bg-gray-700"></div>
            <div className="font-display font-bold text-lg leading-none truncate max-w-[200px] md:max-w-none">
              {path.title}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-xs font-mono text-gray-400">
              <span>
                Module {currentNodeIndex + 1}/{flatNodes.length}
              </span>
              <div className="w-16 h-1 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent-yellow"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
            <ChevronDown
              className={`transition-transform duration-300 text-accent-yellow ${isOpen ? "rotate-180" : ""}`}
            />
          </div>
        </div>

        {/* Dismiss Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDismiss();
          }}
          className="px-4 border-l border-gray-800 hover:bg-red-900 hover:text-white text-gray-500 transition-colors flex items-center justify-center"
          title="Hide Syllabus"
        >
          <X size={16} />
        </button>
      </div>

      {/* Expanded Map View */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-gray-800 bg-gray-900"
          >
            <div className="max-w-3xl mx-auto px-6 py-8">
              <div className="flex justify-between items-end mb-8">
                <div>
                  <h3 className="font-display font-bold text-2xl mb-2">
                    Your Journey
                  </h3>
                  <p className="text-gray-400 font-serif text-sm max-w-md">
                    {path.description}
                  </p>
                </div>
                <Link
                  to={`/path/${path.id}`}
                  className="text-xs font-bold uppercase tracking-widest text-white border border-white px-4 py-2 hover:bg-white hover:text-black transition-colors"
                >
                  View Full Path
                </Link>
              </div>

              <div className="relative border-l-2 border-gray-700 ml-2 space-y-8 py-2 max-h-[60vh] overflow-y-auto custom-scrollbar">
                {flatNodes.map((node, idx) => {
                  const isPast = idx < currentNodeIndex;
                  const isCurrent = idx === currentNodeIndex;
                  const curatedArticle = allArticles.find(
                    (a) => a.id === node.curatedArticleIds[0],
                  );

                  return (
                    <div key={node.id} className="relative pl-8">
                      <div
                        className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 transition-colors ${
                          isPast
                            ? "bg-accent-yellow border-accent-yellow"
                            : isCurrent
                              ? "bg-black border-accent-yellow ring-4 ring-accent-yellow/20"
                              : "bg-gray-900 border-gray-600"
                        }`}
                      >
                        {isPast && (
                          <CheckCircle
                            size={12}
                            className="text-black absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                          />
                        )}
                      </div>

                      <div
                        className={`${isCurrent ? "opacity-100" : "opacity-60 hover:opacity-100"} transition-opacity`}
                      >
                        <h4
                          className={`text-sm font-bold uppercase tracking-widest mb-1 ${isCurrent ? "text-accent-yellow" : "text-gray-400"}`}
                        >
                          Module {idx + 1}: {node.title}
                        </h4>
                        {curatedArticle ? (
                          <Link
                            to={`/article/${curatedArticle.id}`}
                            className="block group"
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-display text-xl font-bold group-hover:underline decoration-accent-yellow underline-offset-4">
                                {curatedArticle.title}
                              </span>
                              {isCurrent && (
                                <span className="text-xs bg-accent-yellow text-black px-1.5 py-0.5 font-bold uppercase rounded-sm">
                                  Reading
                                </span>
                              )}
                            </div>
                          </Link>
                        ) : (
                          <span className="text-gray-500 italic">
                            Topic Overview
                          </span>
                        )}
                      </div>
                    </div>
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
