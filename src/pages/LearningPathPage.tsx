import React, { useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import type { SyllabusNode } from "@knowledge-system/shared/learning-path";
import type { Article } from "@knowledge-system/shared/knowledge";
import { NodeStatus, NodeType } from "@knowledge-system/shared/learning-path";
import { Difficulty } from "@knowledge-system/shared/knowledge";
import {
  ArrowLeft,
  Clock,
  RefreshCw,
  ChevronRight,
  GitBranch,
  CheckCircle,
  Circle,
  ArrowDown,
  ArrowRight as ArrowRightIcon,
  CornerDownRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "../context/StoreContext";
import { useGetLearningPath, useListArticles } from "../hooks/useApi";

// --- Components ---

const StatusBadge: React.FC<{
  status: NodeStatus;
}> = ({ status }) => {
  if (status === NodeStatus.STABLE) return null;
  const colors: Record<NodeStatus, string> = {
    [NodeStatus.UNSPECIFIED]: "",
    [NodeStatus.STABLE]: "",
    [NodeStatus.NEW]: "bg-blue-600 text-white",
    [NodeStatus.UPDATED]: "bg-accent-yellow text-black",
    [NodeStatus.ARCHIVED]: "bg-gray-200 text-gray-500",
  };
  const labels: Record<NodeStatus, string> = {
    [NodeStatus.UNSPECIFIED]: "",
    [NodeStatus.STABLE]: "",
    [NodeStatus.NEW]: "New",
    [NodeStatus.UPDATED]: "Updated",
    [NodeStatus.ARCHIVED]: "Archived",
  };
  return (
    <span
      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ml-2 ${colors[status]}`}
    >
      {labels[status]}
    </span>
  );
};

// --- Single Node Card ---
const NodeCard: React.FC<{
  node: SyllabusNode;
  hasRead: (id: string) => boolean;
  isCompleted: boolean;
  allArticles: Article[];
}> = ({ node, hasRead, isCompleted, allArticles }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const curatedArticles = node.curatedArticleIds
    .map((id) => allArticles.find((a) => a.id === id))
    .filter(Boolean);
  const dynamicArticles = node.dynamicTags
    ? allArticles.filter(
        (a) =>
          !node.curatedArticleIds.includes(a.id) &&
          a.tags.some((t) => node.dynamicTags?.includes(t)),
      )
    : [];

  const isBranch = node.type === NodeType.BRANCH;
  const totalItems = curatedArticles.length + dynamicArticles.length;

  return (
    <div className="relative group z-10">
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className={`
                    relative border rounded-xl overflow-hidden transition-all duration-300 bg-white dark:bg-gray-900 cursor-pointer
                    ${
                      isCompleted
                        ? "border-black dark:border-white shadow-sm"
                        : "border-gray-200 dark:border-gray-800 hover:border-black dark:hover:border-white hover:shadow-md"
                    }
                `}
      >
        {isBranch && (
          <div className="bg-gray-100 dark:bg-gray-800 px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-gray-500 border-b border-gray-200 dark:border-gray-700 flex items-center gap-2">
            <GitBranch size={12} /> Alternative Path
          </div>
        )}

        <div className="p-5">
          <div className="flex justify-between items-start gap-4">
            <div className="flex-1">
              <h3
                className={`text-lg md:text-xl font-display font-bold leading-tight mb-2 text-black dark:text-white`}
              >
                {node.title}
                <StatusBadge status={node.status} />
              </h3>
              {node.description && (
                <p className="text-sm text-gray-500 dark:text-gray-400 font-serif leading-relaxed mb-4">
                  {node.description}
                </p>
              )}

              <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-gray-400">
                {isCompleted ? (
                  <span className="text-green-600 dark:text-green-400 flex items-center gap-1">
                    <CheckCircle size={14} /> Complete
                  </span>
                ) : (
                  <span className="flex items-center gap-1">
                    <Circle size={14} /> {totalItems} Steps
                  </span>
                )}
              </div>
            </div>

            <button
              className={`p-2 rounded-full transition-colors shrink-0 ${isExpanded ? "bg-black text-white dark:bg-white dark:text-black" : "bg-gray-100 dark:bg-gray-800 text-black dark:text-white"}`}
            >
              <ChevronRight
                size={16}
                className={`transition-transform duration-300 ${isExpanded ? "rotate-90" : ""}`}
              />
            </button>
          </div>

          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-6 mt-6 border-t border-gray-100 dark:border-gray-800 space-y-3">
                  {curatedArticles.map((article: Article) => {
                    const isRead = hasRead(article.id);
                    return (
                      <Link
                        to={`/article/${article.id}`}
                        key={article.id}
                        className="block group/item"
                      >
                        <div
                          className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${isRead ? "bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-900" : "bg-gray-50 dark:bg-gray-800 border-transparent hover:border-black dark:hover:border-white"}`}
                        >
                          <div className="flex items-center gap-3">
                            {isRead ? (
                              <CheckCircle
                                size={16}
                                className="text-green-600 dark:text-green-400 shrink-0"
                              />
                            ) : (
                              <Circle
                                size={16}
                                className="text-gray-300 shrink-0"
                              />
                            )}
                            <span
                              className={`font-bold font-display text-sm ${isRead ? "text-green-800 dark:text-green-400" : "text-black dark:text-white"}`}
                            >
                              {article.title}
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                  {dynamicArticles.map((article) => (
                    <Link
                      to={`/article/${article.id}`}
                      key={article.id}
                      className="block group/item pl-8"
                    >
                      <div className="flex items-center gap-2 text-sm text-gray-500 hover:text-black dark:hover:text-white">
                        <ArrowRightIcon size={12} />
                        <span>{article.title}</span>
                      </div>
                    </Link>
                  ))}

                  {totalItems === 0 && (
                    <div className="text-sm text-gray-400 italic text-center py-2">
                      Checkpoint Node
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

// --- Linear Path Renderer ---
// Flattens the recursive tree into a linear list until a split occurs
const LinearPathRenderer: React.FC<{
  roots: SyllabusNode[];
  hasRead: (id: string) => boolean;
  allArticles: Article[];
}> = ({ roots, hasRead, allArticles }) => {
  // Flatten logic
  const items = useMemo(() => {
    const result: Array<{ type: "node" | "branch" | "end"; data: SyllabusNode | SyllabusNode[] | null }> = [];
    const nodesToProcess = [...roots];

    while (nodesToProcess.length > 0) {
      const node = nodesToProcess.shift()!;
      result.push({ type: "node", data: node });

      if (node.children && node.children.length > 0) {
        if (node.children.length === 1) {
          nodesToProcess.unshift(node.children[0] as SyllabusNode);
        } else {
          result.push({ type: "branch", data: node.children });
        }
      }
    }
    result.push({ type: "end", data: null });
    return result;
  }, [roots]);

  return (
    <div className="flex flex-col">
      {items.map((item, idx) => {
        const isFirst = idx === 0;
        const isLast = idx === items.length - 1;

        if (item.type === "node") {
          const node = item.data as SyllabusNode;
          const curatedArticles = node.curatedArticleIds
            .map((id) => allArticles.find((a) => a.id === id))
            .filter(Boolean);
          const isCompleted =
            curatedArticles.length > 0 &&
            curatedArticles.every((a) => hasRead(a!.id));
          const effectiveCompletion =
            curatedArticles.length === 0 ? true : isCompleted; // Containers are complete by default for visual flow

          return (
            <div key={node.id} className="flex relative">
              {/* Single Spine Column */}
              <div className="w-12 md:w-16 shrink-0 flex flex-col items-center relative">
                {!isFirst && (
                  <div className="w-0.5 h-8 bg-gray-200 dark:bg-gray-800" />
                )}
                <div
                  className={`relative z-10 w-4 h-4 rounded-full border-2 transition-colors ${effectiveCompletion ? "bg-black border-black dark:bg-white dark:border-white" : "bg-white border-gray-300 dark:bg-black dark:border-gray-700"}`}
                />
                {!isLast && (
                  <div className="w-0.5 flex-1 bg-gray-200 dark:bg-gray-800 min-h-[40px]" />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 pb-12 min-w-0">
                <NodeCard
                  node={node}
                  hasRead={hasRead}
                  isCompleted={effectiveCompletion}
                  allArticles={allArticles}
                />
              </div>
            </div>
          );
        }

        if (item.type === "branch") {
          const branches = item.data as SyllabusNode[];
          return (
            <div
              key={`branch-${idx}`}
              className="flex relative overflow-hidden"
            >
              {/* Spine continues to the branch point */}
              <div className="w-12 md:w-16 shrink-0 flex flex-col items-center relative">
                <div className="w-0.5 h-8 bg-gray-200 dark:bg-gray-800" />
                <div className="relative z-10 w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-700 flex items-center justify-center text-gray-500">
                  <GitBranch size={14} />
                </div>
                {/* No line continuing down for branch widget itself, usually ends or restarts inside */}
              </div>

              <div className="flex-1 pb-12 min-w-0 overflow-hidden">
                <div className="mb-4 pt-1">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-gray-500 flex items-center gap-2">
                    Path Splits ({branches.length} options){" "}
                    <ArrowRightIcon size={12} />
                  </h4>
                </div>

                {/* Horizontal Scroll Area */}
                <div className="flex overflow-x-auto gap-4 pb-6 snap-x snap-mandatory -ml-16 pl-16 pr-4 w-[calc(100%+4rem)] scrollbar-hide">
                  {branches.map((branchRoot) => (
                    <div
                      key={branchRoot.id}
                      className="snap-start shrink-0 w-[85vw] md:w-[400px]"
                    >
                      <div className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 md:p-6 h-full">
                        <div className="flex items-center gap-2 mb-6 opacity-60">
                          <CornerDownRight size={16} />
                          <span className="text-xs font-bold uppercase">
                            {branchRoot.title} Path
                          </span>
                        </div>
                        {/* Recursive call for the branch's own linear path */}
                        <LinearPathRenderer
                          roots={[branchRoot]}
                          hasRead={hasRead}
                          allArticles={allArticles}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        }

        if (item.type === "end") {
          return (
            <div key="end-marker" className="flex relative">
              <div className="w-12 md:w-16 shrink-0 flex flex-col items-center relative">
                <div className="w-0.5 h-8 bg-gray-200 dark:bg-gray-800" />
                <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center shrink-0 border-4 border-white dark:border-gray-900 shadow-sm z-10">
                  <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                </div>
              </div>
              <div className="flex-1 pt-2 pl-1">
                <span className="text-xs font-bold uppercase tracking-widest text-gray-400">
                  Path End
                </span>
              </div>
            </div>
          );
        }
        return null;
      })}
    </div>
  );
};

export const LearningPathPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [showChangelog, setShowChangelog] = useState(false);
  const { hasRead } = useStore();

  // Fetch learning path and articles from API
  const { data: pathData, isLoading: pathLoading, error: pathError } = useGetLearningPath(id ?? '');
  const { data: articlesData } = useListArticles({});

  const path = pathData; // ConnectRPC returns LearningPath directly, not nested
  const allArticles = articlesData?.articles ?? [];

  // Show loading state
  if (pathLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-black dark:border-white"></div>
          <p className="mt-4 text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest">Loading Learning Path...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (pathError || !path) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-display font-bold mb-4 dark:text-white">Learning Path Not Found</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">The learning path you&apos;re looking for doesn&apos;t exist or couldn&apos;t be loaded.</p>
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

  // Calculate Progress
  const flatten = (n: SyllabusNode[]): SyllabusNode[] => {
    let flat: SyllabusNode[] = [];
    n.forEach((node) => {
      flat.push(node);
      if (node.children) flat = flat.concat(flatten(node.children));
    });
    return flat;
  };
  const allNodes = flatten(path.syllabus);
  const totalCuratedArticles = allNodes.reduce(
    (acc, node) => acc + node.curatedArticleIds.length,
    0,
  );
  const readCuratedArticles = allNodes.reduce(
    (acc, node) =>
      acc + node.curatedArticleIds.filter((id) => hasRead(id)).length,
    0,
  );
  const percentComplete =
    totalCuratedArticles > 0
      ? Math.round((readCuratedArticles / totalCuratedArticles) * 100)
      : 0;

  return (
    <div>
      <div className="mb-12">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Library
        </Link>

        <div className="grid md:grid-cols-12 gap-12 border-b border-black dark:border-gray-700 pb-12">
          <div className="md:col-span-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="bg-accent-yellow text-black px-3 py-1 text-xs font-bold uppercase tracking-widest">
                Live Syllabus
              </span>
              {path.updates.length > 0 && (
                <button
                  onClick={() => setShowChangelog(!showChangelog)}
                  className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <RefreshCw size={12} /> {path.updates.length} Recent Updates
                </button>
              )}
            </div>

            <h1 className="text-5xl md:text-7xl font-display font-bold mb-6 leading-[0.9] text-black dark:text-white">
              {path.title}
            </h1>
            <p className="text-xl font-serif text-gray-600 dark:text-gray-300 max-w-2xl">
              {path.description}
            </p>

            {/* Progress Bar */}
            <div className="mt-8 max-w-md">
              <div className="flex justify-between text-xs font-bold uppercase tracking-widest mb-2 text-black dark:text-white">
                <span>Your Progress</span>
                <span>{percentComplete}%</span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentComplete}%` }}
                  className="h-full bg-black dark:bg-white"
                />
              </div>
            </div>

            {/* Changelog Dropdown */}
            <AnimatePresence>
              {showChangelog && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 p-6 mt-6 rounded-lg">
                    <h4 className="font-bold text-sm uppercase tracking-widest mb-4 text-blue-800 dark:text-blue-300">
                      Change Log
                    </h4>
                    <div className="space-y-4">
                      {path.updates.map((update, idx) => (
                        <div key={idx} className="flex gap-4 text-sm">
                          <span className="font-mono text-blue-600 dark:text-blue-400 shrink-0">
                            {update.date}
                          </span>
                          <span className="text-gray-700 dark:text-gray-300">
                            {update.description}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="md:col-span-4 flex flex-col justify-end border-l border-gray-200 dark:border-gray-800 pl-8 text-black dark:text-white">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Clock size={20} />
                <span className="font-mono font-bold">
                  {path.totalTime} Est.
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div
                  className={`w-3 h-3 rounded-full ${path.difficulty === Difficulty.BEGINNER ? "bg-green-500" : path.difficulty === Difficulty.INTERMEDIATE ? "bg-yellow-500" : "bg-red-500"}`}
                ></div>
                <span className="font-mono font-bold">{path.difficulty === Difficulty.BEGINNER ? "Beginner" : path.difficulty === Difficulty.INTERMEDIATE ? "Intermediate" : "Advanced"}</span>
              </div>
              <div className="flex items-center gap-3">
                <RefreshCw size={20} />
                <span className="font-mono font-bold">
                  Updated {path.lastUpdated}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* The Linear Metro Map */}
      <div className="max-w-4xl mx-auto pb-24 relative px-4 md:px-0">
        <div className="relative pt-8">
          {/* Start Marker */}
          <div className="flex items-center relative">
            <div className="w-12 md:w-16 shrink-0 flex justify-center">
              <div className="w-8 h-8 rounded-full bg-black dark:bg-white flex items-center justify-center shrink-0 border-4 border-white dark:border-gray-900 shadow-md z-10">
                <ArrowDown size={14} className="text-white dark:text-black" />
              </div>
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-gray-400 pt-2">
              Start Journey
            </span>
          </div>

          {/* The Path Tree */}
          <LinearPathRenderer roots={path.syllabus} hasRead={hasRead} allArticles={allArticles} />
        </div>

        <div className="mt-24 p-8 bg-black dark:bg-white text-white dark:text-black text-center rounded-xl">
          <h3 className="font-display font-bold text-2xl mb-2">
            Certification Track
          </h3>
          <p className="font-serif text-gray-400 dark:text-gray-600">
            Track your progress and receive updates when new modules are added
            to this path.
          </p>
          <button className="mt-6 bg-accent-yellow text-black font-bold px-8 py-3 hover:bg-white dark:hover:bg-gray-200 transition-colors">
            Track This Path
          </button>
        </div>
      </div>
    </div>
  );
};
