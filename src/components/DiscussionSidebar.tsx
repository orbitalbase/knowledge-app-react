import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  MessageSquare,
  Link as LinkIcon,
  Youtube,
  FileText,
  Globe,
  Send,
  Brain,
  Play,
} from "lucide-react";
import type { Comment, Citation } from "@knowledge-system/shared/interaction";
import { CitationType } from "@knowledge-system/shared/interaction";
import { useStore } from "../context/StoreContext";
import { useGetQuiz } from "../hooks/useApi";
import type { Quiz } from "@knowledge-system/shared/quiz";
import { QuizRunner } from "./QuizRunner";

interface DiscussionSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  articleId: string;
  comments: Comment[];
  citations: Citation[];
  highlightedId?: string | null;
  variant?: "mobile" | "desktop";
}

export const DiscussionSidebar: React.FC<DiscussionSidebarProps> = ({
  isOpen,
  onClose,
  articleId,
  comments,
  citations,
  highlightedId,
}) => {
  const { user, addComment, quizResults } = useStore();
  const [activeTab, setActiveTab] = useState<
    "comments" | "citations" | "quizzes"
  >("comments");
  const [newComment, setNewComment] = useState("");

  // Quiz State - fetch quiz from API if available
  const { data: quizData } = useGetQuiz(articleId);
  const availableQuizzes: Quiz[] = quizData?.quiz ? [quizData.quiz] : [];
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);

  React.useEffect(() => {
    if (highlightedId) {
      const isComment = comments.some((c) => c.id === highlightedId);
      const isCitation = citations.some((c) => c.id === highlightedId);
      if (isComment) setActiveTab("comments");
      if (isCitation) setActiveTab("citations");
    }
  }, [highlightedId, comments, citations]);

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    addComment(articleId, newComment);
    setNewComment("");
  };

  // --- QUIZ VIEW RENDERER ---
  if (activeQuizId) {
    const quiz = availableQuizzes.find((q) => q.id === activeQuizId);
    if (!quiz) return null;

    return (
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/20 z-[60] backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-0 md:left-auto md:w-[450px] z-[70] bg-white dark:bg-gray-900 shadow-2xl"
            >
              <QuizRunner
                quiz={quiz}
                onComplete={() => setActiveQuizId(null)}
                onCancel={() => setActiveQuizId(null)}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 z-[40] backdrop-blur-sm"
          />

          {/* Sidebar Drawer Container */}
          {/* Using fixed inset-0 ensures it fits the viewport exactly on mobile */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 md:left-auto md:w-[450px] z-[50] bg-white dark:bg-gray-900 shadow-2xl flex flex-col"
          >
            {/* 1. HEADER (Fixed Height) */}
            <div className="flex-none flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 z-10">
              <div className="flex gap-4 overflow-x-auto scrollbar-hide">
                <button
                  onClick={() => setActiveTab("comments")}
                  className={`text-base font-display font-bold pb-1 transition-colors whitespace-nowrap ${activeTab === "comments" ? "text-black dark:text-white border-b-2 border-black dark:border-white" : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"}`}
                >
                  Disc.{" "}
                  <span className="text-xs align-top ml-1 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded-full text-gray-500 dark:text-gray-400">
                    {comments.length}
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab("citations")}
                  className={`text-base font-display font-bold pb-1 transition-colors whitespace-nowrap ${activeTab === "citations" ? "text-black dark:text-white border-b-2 border-black dark:border-white" : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"}`}
                >
                  Links{" "}
                  <span className="text-xs align-top ml-1 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded-full text-gray-500 dark:text-gray-400">
                    {citations.length}
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab("quizzes")}
                  className={`text-base font-display font-bold pb-1 transition-colors whitespace-nowrap ${activeTab === "quizzes" ? "text-black dark:text-white border-b-2 border-black dark:border-white" : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"}`}
                >
                  Challenges{" "}
                  <span className="text-xs align-top ml-1 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded-full text-gray-500 dark:text-gray-400">
                    {availableQuizzes.length}
                  </span>
                </button>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors shrink-0 text-black dark:text-white"
              >
                <X size={24} />
              </button>
            </div>

            {/* 2. SCROLLABLE CONTENT (Flex 1) */}
            <div className="flex-1 overflow-y-auto min-h-0 bg-off-white dark:bg-black p-4">
              {activeTab === "comments" && (
                <div className="space-y-4 pb-4">
                  {comments.length === 0 && (
                    <div className="text-center text-gray-400 py-10">
                      <MessageSquare
                        size={48}
                        className="mx-auto mb-4 opacity-20"
                      />
                      <p>&ldquo;Start the conversation.&rdquo;</p>
                    </div>
                  )}
                  {comments.map((comment) => (
                    <div
                      key={comment.id}
                      id={`annotation-${comment.id}`}
                      className={`bg-white dark:bg-gray-900 p-4 rounded-xl border transition-all ${highlightedId === comment.id ? "border-black dark:border-white ring-1 ring-black dark:ring-white shadow-lg" : "border-gray-100 dark:border-gray-800 shadow-sm"}`}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <img
                          src={`https://api.dicebear.com/7.x/initials/svg?seed=${comment.userId}`}
                          alt="user"
                          className="w-8 h-8 rounded-full bg-gray-200"
                        />
                        <div className="flex-1">
                          <div className="text-sm font-bold text-black dark:text-white">
                            User {comment.userId.slice(-4)}
                          </div>
                          <div className="text-[10px] text-gray-400">
                            {new Date(Number(comment.createdAt)).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      {comment.selectedText && (
                        <div className="mb-3 text-xs text-gray-500 border-l-2 border-blue-200 pl-2 italic line-clamp-2">
                          &ldquo;{comment.selectedText}&rdquo;
                        </div>
                      )}
                      <p className="text-gray-800 dark:text-gray-200 text-sm leading-relaxed">
                        {comment.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "citations" && (
                <div className="space-y-4 pb-4">
                  {citations.length === 0 && (
                    <div className="text-center text-gray-400 py-10">
                      <LinkIcon size={48} className="mx-auto mb-4 opacity-20" />
                      <p>No knowledge links yet.</p>
                    </div>
                  )}
                  {citations.map((citation) => (
                    <div
                      key={citation.id}
                      id={`annotation-${citation.id}`}
                      className={`bg-white dark:bg-gray-900 p-4 rounded-xl border transition-all ${highlightedId === citation.id ? "border-accent-yellow ring-1 ring-accent-yellow shadow-lg" : "border-gray-100 dark:border-gray-800 shadow-sm"}`}
                    >
                      <div className="mb-3 text-xs text-gray-500 border-l-2 border-accent-yellow pl-2 italic line-clamp-2 bg-yellow-50/50 dark:bg-yellow-900/20 py-1">
                        &ldquo;{citation.selectedText}&rdquo;
                      </div>

                      <div className="flex items-center gap-2 mb-2">
                        {citation.type === CitationType.YOUTUBE && (
                          <Youtube className="text-red-600" size={16} />
                        )}
                        {citation.type === CitationType.SUBSTACK && (
                          <FileText className="text-orange-500" size={16} />
                        )}
                        {citation.type === CitationType.WEB && (
                          <Globe className="text-blue-500" size={16} />
                        )}
                        <h4 className="font-bold text-sm leading-tight text-black dark:text-white">
                          {citation.title}
                        </h4>
                      </div>
                      <a
                        href={citation.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-gray-500 underline hover:text-black dark:hover:text-white break-all block mb-3"
                      >
                        {citation.url}
                      </a>
                      <div className="flex items-center gap-2 text-[10px] text-gray-400">
                        <img
                          src={`https://api.dicebear.com/7.x/initials/svg?seed=${citation.userId}`}
                          className="w-4 h-4 rounded-full"
                        />
                        <span>Added by User {citation.userId.slice(-4)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "quizzes" && (
                <div className="space-y-4 pb-4">
                  {availableQuizzes.length === 0 && (
                    <div className="text-center text-gray-400 py-10">
                      <Brain size={48} className="mx-auto mb-4 opacity-20" />
                      <p>No challenges available for this article.</p>
                    </div>
                  )}
                  {availableQuizzes.map((quiz) => {
                    const history = quizResults.filter(
                      (r) => r.quizId === quiz.id,
                    );
                    const bestScore =
                      history.length > 0
                        ? Math.max(
                            ...history.map(
                              (h) => (h.score / h.totalQuestions) * 100,
                            ),
                          )
                        : null;

                    return (
                      <div
                        key={quiz.id}
                        className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-black dark:border-gray-700 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] group hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.2)] dark:hover:border-gray-500 transition-all"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <span className="text-xs font-bold uppercase bg-accent-yellow text-black px-2 py-0.5 rounded">
                            Timed Challenge
                          </span>
                          <span className="text-xs font-mono text-gray-500 dark:text-gray-400">
                            {quiz.timeLimitSeconds}s
                          </span>
                        </div>
                        <h4 className="font-display font-bold text-lg mb-2 text-black dark:text-white">
                          {quiz.title}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                          {quiz.description}
                        </p>

                        {bestScore !== null && (
                          <div className="mb-4 text-xs font-bold text-green-600 dark:text-green-400 flex items-center gap-1">
                            <Brain size={12} /> Best Score:{" "}
                            {Math.round(bestScore)}%
                          </div>
                        )}

                        <button
                          onClick={() => {
                            if (!user) {
                              alert("Please login to take quizzes.");
                              return;
                            }
                            setActiveQuizId(quiz.id);
                          }}
                          className="w-full bg-black dark:bg-white text-white dark:text-black py-3 rounded-lg font-bold text-sm uppercase tracking-widest hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                        >
                          <Play size={14} fill="currentColor" />{" "}
                          {history.length > 0 ? "Retake" : "Start"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 3. INPUT FOOTER (Fixed Height) */}
            {activeTab === "comments" && (
              <div className="flex-none p-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 pb-[max(1rem,env(safe-area-inset-bottom))]">
                {user ? (
                  <form onSubmit={handlePostComment} className="relative">
                    <input
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Add to the discussion..."
                      className="w-full pl-4 pr-12 py-3 bg-gray-100 dark:bg-gray-800 dark:text-white rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-black/5 dark:focus:ring-white/10"
                    />
                    <button
                      type="submit"
                      disabled={!newComment.trim()}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-black dark:bg-white text-white dark:text-black rounded-full disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors"
                    >
                      <Send size={14} />
                    </button>
                  </form>
                ) : (
                  <div className="text-center text-sm text-gray-500 dark:text-gray-400 py-2">
                    Please login to contribute.
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
