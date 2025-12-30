
import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ToggleLeft, ToggleRight, MessageSquare, Bookmark, Layers, CheckCircle, Compass } from 'lucide-react';
import { SelectionMenu, InteractionModal } from '../components/ArticleInteraction';
import { DiscussionSidebar } from '../components/DiscussionSidebar';
import { KnowledgeCompass } from '../components/KnowledgeCompass';
import { ReadingProgress } from '../components/ReadingProgress';
import { ContextMap } from '../components/ContextMap';
import { useStore } from '../context/StoreContext';
import { useGetArticle } from '../hooks/useApi';
import type { SyllabusNode } from '@knowledge-system/shared/learning-path';
import type { Article } from '@knowledge-system/shared/knowledge';
import type { Comment, Citation } from '@knowledge-system/shared/interaction';

// --- Memoized Content Component to Prevent Selection Loss ---
const ArticleContent = React.memo(({ html, onMouseUp, onClick }: {
    html: string;
    onMouseUp: (e: React.MouseEvent) => void;
    onClick: (e: React.MouseEvent) => void;
}) => {
    ArticleContent.displayName = 'ArticleContent';
    return (
        <div
            onMouseUp={onMouseUp}
            onClick={onClick}
            className={`
                prose prose-lg md:prose-xl max-w-none dark:prose-invert
                prose-headings:font-display prose-headings:font-bold prose-headings:tracking-tight
                prose-p:font-serif prose-p:text-gray-900 dark:prose-p:text-gray-200 prose-p:leading-loose
                prose-a:text-black dark:prose-a:text-white prose-a:underline prose-a:decoration-1 prose-a:underline-offset-4 hover:prose-a:decoration-2 hover:prose-a:bg-accent-yellow/30
                prose-blockquote:border-l-4 prose-blockquote:border-accent-yellow prose-blockquote:pl-6 prose-blockquote:font-display prose-blockquote:text-2xl prose-blockquote:not-italic prose-blockquote:leading-tight
                first-letter:float-left first-letter:text-5xl md:first-letter:text-7xl first-letter:pr-4 first-letter:font-bold first-letter:font-display first-letter:leading-[0.8] first-letter:mt-2
                relative transition-opacity duration-500
            `}
            dangerouslySetInnerHTML={{ __html: html }}
        />
    );
});

const findPathForArticle = (nodes: SyllabusNode[], articleId: string): boolean => {
    for (const node of nodes) {
        if (node.curatedArticleIds.includes(articleId)) return true;
        if (node.children && findPathForArticle(node.children, articleId)) return true;
    }
    return false;
};

// Helper to find the NEXT article in a linear syllabus sequence
const findNextInSyllabus = (nodes: SyllabusNode[], currentArticleId: string, allArticles: Article[]): { nextId: string, title: string } | null => {
    const flatten = (n: SyllabusNode[]): SyllabusNode[] => {
        let flat: SyllabusNode[] = [];
        n.forEach(node => {
            flat.push(node);
            if (node.children) flat = flat.concat(flatten(node.children));
        });
        return flat;
    };

    const flatNodes = flatten(nodes);

    for (let i = 0; i < flatNodes.length; i++) {
        const node = flatNodes[i];
        if (node.curatedArticleIds.includes(currentArticleId)) {
            const idxInNode = node.curatedArticleIds.indexOf(currentArticleId);
            if (idxInNode < node.curatedArticleIds.length - 1) {
                 const nextArtId = node.curatedArticleIds[idxInNode + 1];
                 const nextArt = allArticles.find(a => a.id === nextArtId);
                 if (nextArt) return { nextId: nextArtId, title: nextArt.title };
            }

            if (i < flatNodes.length - 1) {
                const nextNode = flatNodes[i + 1];
                if (nextNode.curatedArticleIds.length > 0) {
                     const nextArtId = nextNode.curatedArticleIds[0];
                     const nextArt = allArticles.find(a => a.id === nextArtId);
                     if (nextArt) return { nextId: nextArtId, title: nextArt.title };
                }
            }
        }
    }
    return null;
};

export const ArticlePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { getArticleAnnotations, toggleBookmark, isBookmarked, markAsRead, hasRead } = useStore();

  // Fetch article from API - MUST be before any early returns
  const { data: articleData, isLoading: articleLoading, error: articleError } = useGetArticle(id ?? '');

  // ALL hooks MUST be declared before any early returns (React Hooks Rules)
  const [citationMode, setCitationMode] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [selectionPos, setSelectionPos] = useState<{ x: number, y: number } | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'comment' | 'citation' | 'define'>('comment');
  const [activeAnnotationId, setActiveAnnotationId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCompassOpen, setIsCompassOpen] = useState(false);
  const [showResumeToast, setShowResumeToast] = useState(false);
  const [savedProgress, setSavedProgress] = useState(0);
  const [isSyllabusDismissed, setIsSyllabusDismissed] = useState(false);
  const [annotations, setAnnotations] = useState<{ comments: Comment[], citations: Citation[] }>({ comments: [], citations: [] });

  // Derived state
  const article = articleData;
  const bookmarked = article ? isBookmarked(article.id) : false;
  const isReadResult = article ? hasRead(article.id) : false;

  // useMemo MUST also be before early returns
  const processedHTML = useMemo(() => {
    if (!citationMode || !article) return article?.content ?? '';
    let html = article.content;
    const escapeRegExp = (string: string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const allItems = [
        ...annotations.citations.map(c => ({ ...c, isCitation: true })),
        ...annotations.comments.filter(c => c.selectedText).map(c => ({ ...c, isCitation: false }))
    ];
    allItems.sort((a, b) => (b.selectedText?.length || 0) - (a.selectedText?.length || 0));
    allItems.forEach(item => {
        if (!item.selectedText) return;
        try {
            const regex = new RegExp(escapeRegExp(item.selectedText), 'g');
            const className = item.isCitation
                ? "bg-accent-yellow/40 border-b-2 border-accent-yellow cursor-pointer hover:bg-accent-yellow/60 transition-colors"
                : "bg-blue-100 border-b-2 border-blue-200 cursor-pointer hover:bg-blue-200 transition-colors";
            html = html.replace(
                regex,
                `<mark class="${className} py-0.5 px-0.5 rounded-sm" data-annotation-id="${item.id}">${item.selectedText}</mark>`
            );
        } catch {
            console.warn("Could not highlight text segment", item.selectedText);
        }
    });
    return html;
  }, [citationMode, annotations, article]);

  // --- ALL useEffect hooks MUST be before early returns (React Hooks Rules) ---
  useEffect(() => {
    window.scrollTo(0, 0);
    setIsSyllabusDismissed(false);
  }, [id]);

  useEffect(() => {
    if (id) {
      setAnnotations(getArticleAnnotations(id));
      const savedKey = `bold_progress_${id}`;
      const prevProgress = localStorage.getItem(savedKey);
      if (prevProgress) {
        const progressVal = parseFloat(prevProgress);
        if (progressVal > 0.1 && progressVal < 0.90 && !hasRead(id)) {
          setSavedProgress(progressVal);
          setShowResumeToast(true);
        }
      }
    }
  }, [id, getArticleAnnotations, hasRead]);

  useEffect(() => {
    if (!id || !article) return;
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = window.scrollY / totalHeight;
      if (progress > 0) {
        localStorage.setItem(`bold_progress_${id}`, progress.toString());
      }
      if (progress > 0.95) {
        markAsRead(id);
      }
    };
    const throttledScroll = () => requestAnimationFrame(handleScroll);
    window.addEventListener('scroll', throttledScroll);
    return () => window.removeEventListener('scroll', throttledScroll);
  }, [id, article, markAsRead]);

  // Early returns AFTER all hooks (useState, useMemo, useEffect)
  if (articleLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-black dark:border-white"></div>
          <p className="mt-4 text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest">Loading Article...</p>
        </div>
      </div>
    );
  }

  if (articleError || !article) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-display font-bold mb-4 dark:text-white">Article Not Found</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">The article you&apos;re looking for doesn&apos;t exist or couldn&apos;t be loaded.</p>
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

  // --- Handlers ---
  const handleResume = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({
          top: savedProgress * totalHeight,
          behavior: 'smooth'
      });
      setShowResumeToast(false);
  };

  const handleTextSelection = () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || !article) return;

      const selectedText = selection.toString().trim();
      if (selectedText.length < 5) return;

      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();

      setSelectedText(selectedText);
      setSelectionPos({
          x: rect.left + rect.width / 2,
          y: rect.top + window.scrollY + 40
      });
  };

  const handleCite = (url: string, title: string, type: 'citation' | 'define') => {
      // Citation handling would go here
      console.log('[ArticlePage] Cite:', { selectedText, url, title, type });
      closeModal();
  };

  const openModal = (mode: 'comment' | 'citation' | 'define') => {
      setModalMode(mode);
      setModalOpen(true);
      setActiveAnnotationId(null);
  };

  const closeModal = () => {
      setModalOpen(false);
      setSelectedText('');
      setSelectionPos(null);
  };

  const handleAnnotationClick = (annotationId: string) => {
      setActiveAnnotationId(activeAnnotationId === annotationId ? null : annotationId);
  };

  const toggleCitationMode = () => {
      setCitationMode(prev => !prev);
  };

  return (
    <div className="relative min-h-screen bg-off-white dark:bg-black">
        <ReadingProgress />

        {/* Resume Reading Toast */}
        <AnimatePresence>
            {showResumeToast && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg px-4 py-3 flex items-center gap-3"
                >
                    <span className="text-sm text-gray-600 dark:text-gray-400">You were {Math.round(savedProgress * 100)}% through</span>
                    <button
                        onClick={handleResume}
                        className="px-3 py-1 bg-black dark:bg-white text-white dark:text-black text-xs font-bold uppercase rounded hover:bg-gray-800 dark:hover:bg-gray-200"
                    >
                        Resume
                    </button>
                    <button
                        onClick={() => setShowResumeToast(false)}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                        ✕
                    </button>
                </motion.div>
            )}
        </AnimatePresence>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto px-4 py-8 md:py-12">
            {/* Article Header */}
            <header className="mb-12">
                {/* Article Header Tools */}
                <div className="flex flex-wrap justify-between items-center mb-12 mt-12 gap-4">
                    <Link to="/" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors">
                        <ArrowLeft size={14} />
                        Library
                    </Link>

                    <div className="flex gap-2">
                        {isReadResult && (
                            <div className="px-3 py-2 flex items-center gap-2 bg-green-100 text-green-800 rounded-lg mr-2">
                                <CheckCircle size={16} />
                                <span className="text-xs font-bold uppercase">Read</span>
                            </div>
                        )}
                        <button
                            onClick={() => toggleBookmark(article.id)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                bookmarked
                                    ? 'bg-accent-yellow text-black'
                                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                            }`}
                        >
                            <Bookmark size={16} className={bookmarked ? 'fill-current' : ''} />
                        </button>
                        <button
                            onClick={toggleCitationMode}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                citationMode
                                    ? 'bg-accent-yellow text-black'
                                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                            }`}
                        >
                            {citationMode ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                            <span className="ml-2">{citationMode ? 'Annotations On' : 'Annotations'}</span>
                        </button>
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                        >
                            <MessageSquare size={16} />
                        </button>
                    </div>
                </div>

                <div className="mb-8">
                    {article.category && (
                        <span className="inline-block px-3 py-1 mb-4 text-xs font-bold uppercase tracking-widest bg-accent-yellow/20 text-accent-yellow-dark rounded-full">
                            {String(article.category).replace('CATEGORY_', '').toLowerCase().replace('_', ' ')}
                        </span>
                    )}
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold leading-tight mb-6 dark:text-white">
                        {article.title}
                    </h1>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                        {article.author && (
                            <div className="flex items-center gap-2">
                                <span>{article.author.name}</span>
                                <span>•</span>
                                <span>{article.author.role}</span>
                            </div>
                        )}
                        <span>•</span>
                        <span>{article.date}</span>
                        <span>•</span>
                        <span>{article.readTime}</span>
                    </div>
                </div>

                {article.excerpt && (
                    <p className="text-xl text-gray-600 dark:text-gray-300 font-serif leading-relaxed mb-8">
                        {article.excerpt}
                    </p>
                )}

                {article.tags && article.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                        {article.tags.map(tag => (
                            <span
                                key={tag}
                                className="px-3 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full"
                            >
                                #{tag}
                            </span>
                        ))}
                    </div>
                )}
            </header>

            {/* Article Content */}
            <article>
                <ArticleContent
                    html={processedHTML}
                    onMouseUp={handleTextSelection}
                    onClick={(e) => {
                        const target = e.target as HTMLElement;
                        if (target.tagName === 'MARK' && target.dataset.annotationId) {
                            handleAnnotationClick(target.dataset.annotationId);
                        }
                    }}
                />
            </article>

            {/* Article Footer */}
            <footer className="mt-16 pt-8 border-t border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                        Written by {article.author?.name} • {article.date}
                    </div>
                    <div className="flex gap-4">
                        <button
                            onClick={() => toggleBookmark(article.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                bookmarked
                                    ? 'bg-accent-yellow text-black'
                                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                            }`}
                        >
                            <Bookmark size={16} className={bookmarked ? 'fill-current' : ''} />
                            {bookmarked ? 'Saved' : 'Save'}
                        </button>
                    </div>
                </div>
            </footer>
        </div>

        {/* Floating Action Buttons */}
        <div className="fixed right-4 top-1/2 -translate-y-1/2 flex flex-col gap-2">
            <button
                onClick={() => setIsCompassOpen(true)}
                className="p-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                title="Knowledge Compass"
            >
                <Compass size={20} />
            </button>
            <button
                onClick={toggleCitationMode}
                className={`p-3 rounded-lg shadow-lg transition-colors ${
                    citationMode
                        ? 'bg-accent-yellow text-black border-2 border-accent-yellow-dark'
                        : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
                title="Toggle Annotations"
            >
                <Layers size={20} />
            </button>
        </div>

        {/* Selection Menu */}
        <AnimatePresence>
            {selectionPos && selectedText && (
                <SelectionMenu
                    position={selectionPos}
                    onComment={() => openModal('comment')}
                    onCite={() => openModal('citation')}
                    onDefine={() => openModal('define')}
                    onClose={() => {
                        setSelectionPos(null);
                        setSelectedText('');
                    }}
                />
            )}
        </AnimatePresence>

        {/* Interaction Modal */}
        <InteractionModal
            isOpen={modalOpen}
            onClose={closeModal}
            mode={modalMode}
            selectedText={selectedText}
            articleId={article.id}
            onSubmit={handleCite}
        />

        {/* Discussion Sidebar */}
        <DiscussionSidebar
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            articleId={article.id}
            comments={annotations.comments}
            citations={annotations.citations}
        />

        {/* Knowledge Compass */}
        {isCompassOpen && (
            <KnowledgeCompass
                currentArticle={article}
                onClose={() => setIsCompassOpen(false)}
                allArticles={[]}
                learningPaths={[]}
            />
        )}

        {/* Context Map */}
        <ContextMap
            currentArticle={article}
            allArticles={[]}
            learningPaths={[]}
        />
    </div>
  );
};

export default ArticlePage;
