import React from "react";
import { Link } from "react-router-dom";
import { ArrowDown, CheckCircle, Lock, BookOpen } from "lucide-react";
import type { Article } from "@knowledge-system/shared/knowledge";
import type { SyllabusNode, LearningPath } from "@knowledge-system/shared/learning-path";

interface ContextMapProps {
  currentArticle: Article;
  allArticles: Article[];
  learningPaths: LearningPath[];
}

// Helper to find if an article exists deeply in a syllabus tree
const findPathForArticle = (
  nodes: SyllabusNode[],
  articleId: string,
): boolean => {
  for (const node of nodes) {
    if (node.curatedArticleIds.includes(articleId)) return true;
    if (node.children && findPathForArticle(node.children, articleId))
      return true;
  }
  return false;
};

export const ContextMap: React.FC<ContextMapProps> = ({ currentArticle, allArticles, learningPaths }) => {
  // Find which paths this article belongs to
  const parentPaths = learningPaths.filter((path) =>
    findPathForArticle(path.syllabus, currentArticle.id),
  );

  // Find prerequisite articles
  const prerequisites =
    (currentArticle.prerequisites
      ?.map((id) => allArticles.find((a) => a.id === id))
      .filter(Boolean) as Article[]) || [];

  // Find articles that require this one (Next Steps)
  const nextSteps = allArticles.filter((a) =>
    a.prerequisites?.includes(currentArticle.id),
  );

  if (
    parentPaths.length === 0 &&
    prerequisites.length === 0 &&
    nextSteps.length === 0
  ) {
    return null;
  }

  return (
    <div className="bg-off-white dark:bg-black border border-black dark:border-gray-700 p-6 mb-12 transition-colors">
      <h3 className="font-display font-bold text-lg mb-6 uppercase tracking-widest flex items-center gap-2 dark:text-white">
        <BookOpen size={18} /> Knowledge Context
      </h3>

      {/* 1. Learning Paths */}
      {parentPaths.length > 0 && (
        <div className="mb-8">
          <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase block mb-3">
            Part of Syllabus
          </span>
          {parentPaths.map((path) => (
            <Link to={`/path/${path.id}`} key={path.id} className="block group">
              <div className="border border-gray-300 dark:border-gray-700 p-4 bg-white dark:bg-gray-900 group-hover:border-black dark:group-hover:border-white transition-all flex justify-between items-center">
                <div>
                  <span className="text-xs font-mono text-accent-yellow bg-black dark:bg-white dark:text-black px-1.5 py-0.5 rounded-sm">
                    CURRICULUM
                  </span>
                  <h4 className="font-display font-bold text-lg mt-1 group-hover:underline text-black dark:text-white">
                    {path.title}
                  </h4>
                </div>
                <ArrowDown
                  size={16}
                  className="-rotate-90 opacity-0 group-hover:opacity-100 transition-opacity text-black dark:text-white"
                />
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* 2. The Tree Visualization */}
      <div className="relative pl-4 border-l-2 border-dashed border-gray-300 dark:border-gray-700 space-y-8">
        {/* Prerequisites */}
        {prerequisites.length > 0 && (
          <div className="relative">
            <div className="absolute -left-[21px] top-3 w-3 h-3 rounded-full bg-green-500 border-2 border-white dark:border-gray-900 ring-1 ring-gray-200 dark:ring-gray-700"></div>
            <span className="text-xs font-bold text-green-600 dark:text-green-400 uppercase mb-2 block tracking-widest">
              Prerequisites (Completed)
            </span>
            <div className="space-y-3">
              {prerequisites.map((pre) => (
                <Link
                  to={`/article/${pre.id}`}
                  key={pre.id}
                  className="block group"
                >
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 group-hover:text-black dark:group-hover:text-white">
                    <CheckCircle size={14} className="text-green-500" />
                    <span className="group-hover:underline decoration-1 underline-offset-2">
                      {pre.title}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Current Node */}
        <div className="relative">
          <div className="absolute -left-[23px] top-1 w-4 h-4 rounded-full bg-black dark:bg-white border-4 border-white dark:border-black ring-1 ring-black dark:ring-white"></div>
          <span className="text-xs font-bold text-black dark:text-white uppercase mb-1 block tracking-widest">
            Current Node
          </span>
          <div className="font-display font-bold text-xl leading-tight text-black dark:text-white">
            {currentArticle.title}
          </div>
        </div>

        {/* Next Steps */}
        {nextSteps.length > 0 ? (
          <div className="relative">
            <div className="absolute -left-[21px] top-3 w-3 h-3 rounded-full bg-white dark:bg-gray-800 border-2 border-gray-400 dark:border-gray-600"></div>
            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase mb-2 block tracking-widest">
              Next Steps
            </span>
            <div className="space-y-3">
              {nextSteps.map((next) => (
                <Link
                  to={`/article/${next.id}`}
                  key={next.id}
                  className="block group"
                >
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 group-hover:text-black dark:group-hover:text-white">
                    <Lock
                      size={14}
                      className="text-gray-400 dark:text-gray-600 group-hover:text-black dark:group-hover:text-white"
                    />
                    <span className="group-hover:underline decoration-1 underline-offset-2">
                      {next.title}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="relative">
            <div className="absolute -left-[21px] top-3 w-3 h-3 rounded-full bg-white dark:bg-gray-800 border-2 border-gray-400 dark:border-gray-600"></div>
            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase mb-2 block tracking-widest">
              Mastery Achieved
            </span>
            <p className="text-xs text-gray-400 dark:text-gray-500 italic">
              No further dependencies in this chain.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
