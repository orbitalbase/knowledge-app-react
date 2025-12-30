import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowUp,
  ArrowDown,
  ArrowRight,
  GitBranch,
  Map,
  Layers,
  X,
  Hash,
  Share2,
  CornerRightUp,
} from "lucide-react";
import type { Article } from "@knowledge-system/shared/knowledge";
import type { SyllabusNode, LearningPath } from "@knowledge-system/shared/learning-path";

interface KnowledgeCompassProps {
  currentArticle: Article;
  onClose?: () => void;
  allArticles: Article[];
  learningPaths: LearningPath[];
}

const findSyllabusContext = (
  nodes: SyllabusNode[],
  articleId: string,
  pathName: string,
): { pathName: string; step: string } | null => {
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (node.curatedArticleIds.includes(articleId)) {
      return { pathName, step: node.title };
    }
    if (node.children) {
      const found = findSyllabusContext(node.children, articleId, pathName);
      if (found) return found;
    }
  }
  return null;
};

// --- New Compact Node Component for High Density ---
const NodeCard: React.FC<{
  article: Article;
  type: "upstream" | "downstream" | "lateral";
}> = ({ article, type }) => {
  const isUpstream = type === "upstream";
  const isDownstream = type === "downstream";

  return (
    <Link
      to={`/article/${article.id}`}
      className="group relative flex flex-col bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg p-3 hover:bg-black dark:hover:bg-white hover:border-black dark:hover:border-white hover:text-white dark:hover:text-black transition-all duration-200"
    >
      <div className="flex justify-between items-start mb-2">
        <span
          className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${isUpstream ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100 group-hover:bg-white group-hover:text-black dark:group-hover:bg-black dark:group-hover:text-white" : isDownstream ? "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100 group-hover:bg-white group-hover:text-black dark:group-hover:bg-black dark:group-hover:text-white" : "bg-gray-200 text-gray-600 dark:bg-gray-800 dark:text-gray-300 group-hover:bg-gray-800 group-hover:text-gray-300 dark:group-hover:bg-black dark:group-hover:text-white"}`}
        >
          {article.category}
        </span>
        <span className="text-[9px] font-mono opacity-50 dark:text-gray-400 group-hover:text-gray-300 dark:group-hover:text-gray-500">
          {article.readTime}
        </span>
      </div>
      <h4 className="font-display font-bold text-sm leading-tight mb-1 text-black dark:text-white group-hover:text-white dark:group-hover:text-black">
        {article.title}
      </h4>
      <div className="mt-auto pt-2 flex items-center gap-1 text-[9px] font-mono opacity-60 dark:text-gray-400 group-hover:text-gray-300 dark:group-hover:text-gray-500">
        {isUpstream && (
          <>
            <CornerRightUp size={10} /> Foundation
          </>
        )}
        {isDownstream && (
          <>
            <GitBranch size={10} /> Unlock
          </>
        )}
      </div>
    </Link>
  );
};

export const KnowledgeCompass: React.FC<KnowledgeCompassProps> = ({
  currentArticle,
  onClose,
  allArticles,
  learningPaths,
}) => {
  const upstream =
    (currentArticle.prerequisites
      ?.map((id) => allArticles.find((a) => a.id === id))
      .filter(Boolean) as Article[]) || [];
  const downstream = allArticles.filter((a) =>
    a.prerequisites?.includes(currentArticle.id),
  );

  // Broader lateral search to simulate "Web"
  const lateral = allArticles.filter(
    (a) =>
      a.id !== currentArticle.id &&
      (currentArticle.relatedIds?.includes(a.id) ||
        (a.tags.some((t) => currentArticle.tags.includes(t)) &&
          a.category === currentArticle.category)),
  );

  let syllabusInfo = null;
  for (const path of learningPaths) {
    const info = findSyllabusContext(
      path.syllabus,
      currentArticle.id,
      path.title,
    );
    if (info) {
      syllabusInfo = { ...info, pathId: path.id };
      break;
    }
  }

  return (
    <div className="h-full flex flex-col bg-white dark:bg-black transition-colors">
      <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-white dark:bg-black shrink-0">
        <div>
          <h3 className="font-display font-bold text-xl uppercase tracking-tighter flex items-center gap-2 dark:text-white">
            <Share2 size={20} /> Knowledge Graph
          </h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 font-mono mt-1">
            {upstream.length} Inputs • {downstream.length} Outputs •{" "}
            {lateral.length} Related
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors dark:text-white"
          >
            <X size={24} />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-10 custom-scrollbar bg-gray-50/50 dark:bg-black">
        {/* 1. SYLLABUS CONTEXT */}
        {syllabusInfo && (
          <div className="bg-black dark:bg-gray-900 text-white p-5 rounded-xl shadow-lg relative overflow-hidden group border border-transparent dark:border-gray-800">
            <div className="absolute right-0 top-0 opacity-10 transform translate-x-1/3 -translate-y-1/2">
              <Layers size={100} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-accent-yellow text-xs font-bold uppercase tracking-widest mb-3">
                <Map size={14} /> Active Journey
              </div>
              <Link to={`/path/${syllabusInfo.pathId}`} className="block">
                <h4 className="font-display font-bold text-xl mb-1 hover:underline decoration-accent-yellow underline-offset-4">
                  {syllabusInfo.pathName}
                </h4>
                <div className="flex items-center gap-2 text-sm text-gray-400 font-serif italic">
                  <span>Current Step:</span>
                  <span className="text-white not-italic">
                    {syllabusInfo.step}
                  </span>
                </div>
              </Link>
            </div>
          </div>
        )}

        {/* 2. UPSTREAM CLUSTER (Foundations) */}
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-blue-100 dark:bg-blue-900/30 p-1.5 rounded-md">
              <ArrowUp size={16} className="text-blue-700 dark:text-blue-400" />
            </div>
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
              Required Foundations ({upstream.length})
            </span>
          </div>

          {upstream.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {upstream.map((art) => (
                <NodeCard key={art.id} article={art} type="upstream" />
              ))}
            </div>
          ) : (
            <div className="p-4 border border-dashed border-gray-200 dark:border-gray-800 rounded-lg text-center text-xs text-gray-400 italic">
              No prerequisite knowledge required. You can start here.
            </div>
          )}
        </div>

        {/* 3. CURRENT NODE (Center) */}
        <div className="relative py-4">
          <div className="absolute left-0 right-0 top-1/2 h-px bg-gray-200 dark:bg-gray-800 -z-10"></div>
          <div className="bg-white dark:bg-gray-900 border-2 border-black dark:border-white p-6 rounded-xl text-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)] relative z-0">
            <span className="bg-accent-yellow text-black text-[10px] font-bold uppercase px-2 py-1 rounded absolute -top-3 left-1/2 -translate-x-1/2">
              Current Node
            </span>
            <h2 className="font-display font-bold text-2xl leading-tight mb-2 text-black dark:text-white">
              {currentArticle.title}
            </h2>
            <div className="flex justify-center gap-2">
              {currentArticle.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-500 dark:text-gray-400"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 4. DOWNSTREAM CLUSTER (Unlocks) */}
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-purple-100 dark:bg-purple-900/30 p-1.5 rounded-md">
              <ArrowDown
                size={16}
                className="text-purple-700 dark:text-purple-400"
              />
            </div>
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
              Unlocks & Next Steps ({downstream.length})
            </span>
          </div>

          {downstream.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {downstream.map((art) => (
                <NodeCard key={art.id} article={art} type="downstream" />
              ))}
            </div>
          ) : (
            <div className="p-4 border border-dashed border-gray-200 dark:border-gray-800 rounded-lg text-center text-xs text-gray-400 italic">
              This is a mastery node. No further direct dependencies.
            </div>
          )}
        </div>

        {/* 5. LATERAL CLUSTER (Related) */}
        {lateral.length > 0 && (
          <div className="pt-8 border-t border-gray-200 dark:border-gray-800">
            <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-4 block flex items-center gap-2">
              <Hash size={14} /> Connected Concepts
            </span>
            <div className="flex flex-wrap gap-2">
              {lateral.map((art) => (
                <Link
                  key={art.id}
                  to={`/article/${art.id}`}
                  className="px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-md text-xs hover:border-black dark:hover:border-white hover:shadow-md transition-all flex items-center gap-2 group"
                >
                  <span className="font-bold text-gray-600 dark:text-gray-300 group-hover:text-black dark:group-hover:text-white">
                    {art.title}
                  </span>
                  <ArrowRight
                    size={10}
                    className="text-gray-300 dark:text-gray-600 group-hover:text-black dark:group-hover:text-white -ml-1 opacity-0 group-hover:opacity-100 group-hover:ml-0 transition-all"
                  />
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
