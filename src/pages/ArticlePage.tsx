
import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ToggleLeft, ToggleRight, MessageSquare, Bookmark, Map, Layers, EyeOff, Eye, ArrowRight, CheckCircle } from 'lucide-react';
import { SelectionMenu, InteractionModal } from '../components/ArticleInteraction';
import { DiscussionSidebar } from '../components/DiscussionSidebar';
import { KnowledgeCompass } from '../components/KnowledgeCompass';
import { PrerequisiteCheck } from '../components/PrerequisiteCheck';
import { SyllabusBanner } from '../components/SyllabusBanner';
import { ReadingProgress } from '../components/ReadingProgress';
import { TableOfContents } from '../components/TableOfContents';
import { ContextMap } from '../components/ContextMap';
import { ResumeReadingToast } from '../components/ResumeReadingToast';
import { useStore } from '../context/StoreContext';
import { useGetArticle, useListArticles, useListLearningPaths } from '../hooks/useApi';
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
    // Flatten logic for simple next/prev finding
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
            // Check if there are more articles in THIS node
            const idxInNode = node.curatedArticleIds.indexOf(currentArticleId);
            if (idxInNode < node.curatedArticleIds.length - 1) {
                 const nextArtId = node.curatedArticleIds[idxInNode + 1];
                 const nextArt = allArticles.find(a => a.id === nextArtId);
                 if (nextArt) return { nextId: nextArtId, title: nextArt.title };
            }

            // Otherwise check NEXT node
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

  // Fetch article from API
  const { data: articleData, isLoading: articleLoading, error: articleError } = useGetArticle(id ?? '');
  const { data: allArticlesData } = useListArticles({});
  const { data: pathsData } = useListLearningPaths({});

  const article = articleData?.article;
  const allArticles = allArticlesData?.articles ?? [];
  const learningPaths = pathsData?.learningPaths ?? [];

  // Show loading state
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

  // Show error state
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
  
  const [annotations, setAnnotations] = useState<{ comments: Comment[], citations: Citation[] }>({ comments: [], citations: [] });
  const [citationMode, setCitationMode] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [selectionPos, setSelectionPos] = useState<{ x: number, y: number } | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'comment' | 'citation' | 'define'>('comment');
  const [activeAnnotationId, setActiveAnnotationId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCompassOpen, setIsCompassOpen] = useState(false);
  
  // Persistence & Resume Logic
  const [showResumeToast, setShowResumeToast] = useState(false);
  const [savedProgress, setSavedProgress] = useState(0);

  const [isSyllabusDismissed, setIsSyllabusDismissed] = useState(false);

  const activeSyllabus = useMemo(() => {
      if (!article) return null;
      return learningPaths.find(path => findPathForArticle(path.syllabus, article.id));
  }, [article]);

  const nextModule = useMemo(() => {
      if (!activeSyllabus || !article) return null;
      return findNextInSyllabus(activeSyllabus.syllabus, article.id, allArticles);
  }, [activeSyllabus, article, allArticles]);

  // --- Scroll Reset Effect ---
  useEffect(() => {
    window.scrollTo(0, 0);
    setIsSyllabusDismissed(false); 
  }, [id]);

  // --- Data Loading & Read Tracking Effect ---
  useEffect(() => {
    if (id) {
        setAnnotations(getArticleAnnotations(id));
        
        // Check local storage for progress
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

  // --- Save Progress on Scroll & Auto Mark Read ---
  useEffect(() => {
      if (!id) return;
      
      const handleScroll = () => {
          const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
          const progress = window.scrollY / totalHeight;
          
          if (progress > 0) {
              localStorage.setItem(`bold_progress_${id}`, progress.toString());
          }

          // Auto-mark as read when near bottom
          if (progress > 0.95) {
              markAsRead(id);
          }
      };
      
      const throttledScroll = () => requestAnimationFrame(handleScroll);
      window.addEventListener('scroll', throttledScroll);
      
      return () => window.removeEventListener('scroll', throttledScroll);
  }, [id, markAsRead]);

  const bookmarked = isBookmarked(article.id);
  const isRead = hasRead(article.id);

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
    if (!selection || selection.isCollapsed) return;

    const text = selection.toString().trim();
    if (text.length < 3) return; 

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    
    // We update state here, but since ArticleContent is memoized, 
    // it won't re-render unless 'html' prop changes.
    setSelectedText(text);
    setSelectionPos({
      x: rect.left + window.scrollX + (rect.width / 2), 
      y: rect.top + window.scrollY,
    });
  };

  const handleOpenModal = (mode: 'comment' | 'citation' | 'define') => {
    setModalMode(mode);
    setModalOpen(true);
    setSelectionPos(null); 
  };

  const handleContentClick = (e: React.MouseEvent) => {
      // Clear menu if clicking elsewhere (and not on a button in the menu, handled by menu itself generally)
      if (selectionPos && !(e.target as HTMLElement).closest('button')) {
         setSelectionPos(null);
      }

      const target = e.target as HTMLElement;
      if (target.tagName === 'MARK' && target.dataset.annotationId) {
          setActiveAnnotationId(target.dataset.annotationId);
          setIsSidebarOpen(true);
          e.stopPropagation();
      } else {
          setActiveAnnotationId(null);
      }
  };

  const processedHTML = useMemo(() => {
    if (!citationMode) return article.content;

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
  }, [citationMode, annotations, article.content]);

  return (
    <div className="relative">
      
      <ReadingProgress />

      <ResumeReadingToast 
        isVisible={showResumeToast} 
        progress={savedProgress} 
        onResume={handleResume} 
        onDismiss={() => setShowResumeToast(false)} 
      />

      {activeSyllabus && (
          <div className="w-full">
                <SyllabusBanner
                    path={activeSyllabus}
                    currentArticleId={article.id}
                    isDismissed={isSyllabusDismissed}
                    onDismiss={() => setIsSyllabusDismissed(true)}
                    allArticles={allArticles}
                />
          </div>
      )}

      {/* Floating Map Trigger */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        onClick={() => setIsCompassOpen(true)}
        className="fixed bottom-8 right-8 z-40 bg-black dark:bg-white text-white dark:text-black w-14 h-14 rounded-full flex items-center justify-center shadow-xl border-2 border-white dark:border-black hover:bg-accent-yellow hover:text-black hover:scale-110 transition-all group"
      >
          <Map size={24} className="group-hover:rotate-12 transition-transform" />
      </motion.button>


      <div className={`max-w-7xl mx-auto flex items-start px-4 md:px-6`}>
          
          <motion.div 
            layout 
            className={`flex-1 min-w-0 transition-all duration-500`}
          >
              <div 
                className={`mx-auto transition-all duration-500 relative z-10 max-w-3xl`}
              >
                {/* TABLE OF CONTENTS */}
                <TableOfContents />

                {/* Article Header Tools */}
                <div className="flex flex-wrap justify-between items-center mb-12 mt-12 gap-4">
                    <Link to="/" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors">
                        <ArrowLeft size={14} />
                        Library
                    </Link>

                    <div className="flex gap-2">
                         {isRead && (
                             <div className="px-3 py-2 flex items-center gap-2 bg-green-100 text-green-800 rounded-lg mr-2">
                                 <CheckCircle size={16} />
                                 <span className="text-xs font-bold uppercase">Read</span>
                             </div>
                         )}

                        {activeSyllabus && (
                            <button 
                                onClick={() => setIsSyllabusDismissed(!isSyllabusDismissed)}
                                className={`bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 px-3 py-2 flex items-center gap-2 transition-all ${!isSyllabusDismissed ? 'bg-black dark:bg-white text-white dark:text-black border-black dark:border-white' : 'text-black dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                                title="Toggle Syllabus Banner"
                            >
                                {isSyllabusDismissed ? <EyeOff size={20} /> : <Eye size={20} />}
                                <span className="text-xs font-bold uppercase hidden md:inline">Syllabus</span>
                            </button>
                        )}

                        <button 
                            onClick={() => toggleBookmark(article.id)}
                            className={`bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 px-3 py-2 flex items-center justify-center transition-all ${bookmarked ? 'bg-black dark:bg-white text-white dark:text-black border-black' : 'hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                        >
                            <Bookmark size={20} fill={bookmarked ? "currentColor" : "none"} />
                        </button>
                        <button 
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className={`bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 px-3 py-2 flex items-center gap-2 transition-all ${isSidebarOpen ? 'bg-black dark:bg-white text-white dark:text-black border-black' : 'hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                        >
                            <MessageSquare size={20} />
                            <span className="text-xs font-bold font-mono">{annotations.comments.length}</span>
                        </button>
                        <button 
                            onClick={() => setCitationMode(!citationMode)}
                            className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 px-4 py-2 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all group"
                        >
                            <span className={`text-xs font-bold uppercase tracking-widest ${citationMode ? 'text-black dark:text-white' : 'text-gray-400'}`}>
                                {citationMode ? 'Context' : 'Reading'}
                            </span>
                            {citationMode ? <ToggleRight size={24} className="text-accent-yellow fill-black dark:fill-white" /> : <ToggleLeft size={24} className="text-gray-300 dark:text-gray-600" />}
                        </button>
                    </div>
                </div>

                <header className="mb-16 text-center">
                    <div className="flex flex-col items-center gap-3 mb-6">
                        <div className="inline-block bg-white dark:bg-gray-900 border border-black dark:border-white px-3 py-1 text-xs font-bold uppercase tracking-widest shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]">
                            {article.category}
                        </div>
                        
                        {activeSyllabus && isSyllabusDismissed && (
                            <button 
                                onClick={() => setIsSyllabusDismissed(false)}
                                className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-accent-yellow hover:bg-black px-2 py-1 rounded transition-colors"
                            >
                                <Layers size={12} /> View Syllabus Context
                            </button>
                        )}
                    </div>

                    <h1 className="text-4xl md:text-7xl font-display font-bold leading-[1.0] md:leading-[0.9] mb-8 text-bold-black dark:text-white tracking-tighter">
                        {article.title}
                    </h1>
                    
                    <div className="text-lg md:text-2xl font-serif italic text-gray-500 dark:text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
                        &ldquo;{article.excerpt}&rdquo;
                    </div>

                    <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 border-y border-gray-200 dark:border-gray-800 py-6">
                        <div className="flex items-center gap-3">
                            <img src={article.author.avatar} alt={article.author.name} className="w-12 h-12 rounded-full grayscale border border-gray-200 dark:border-gray-700" />
                            <div className="text-left">
                                <p className="font-bold text-sm uppercase tracking-wider dark:text-white">{article.author.name}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">{article.author.role}</p>
                            </div>
                        </div>
                        <div className="h-px w-12 bg-gray-200 dark:bg-gray-800 md:h-12 md:w-px"></div>
                        <div className="text-left">
                             <p className="font-bold text-sm uppercase tracking-wider dark:text-white">Published</p>
                             <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">{article.date} • {article.readTime}</p>
                        </div>
                    </div>
                </header>
                
                {/* PRE-FLIGHT CHECK */}
                <PrerequisiteCheck currentArticle={article} allArticles={allArticles} />

                {/* Content Body */}
                <ArticleContent 
                    html={processedHTML}
                    onMouseUp={handleTextSelection}
                    onClick={handleContentClick}
                />
            
                <hr className="my-16 border-black dark:border-white" />

                {/* 3. CONTEXT MAP (Bottom of Article) */}
                <ContextMap currentArticle={article} allArticles={allArticles} learningPaths={learningPaths} />

                {/* 4. NEXT MODULE CARD */}
                {nextModule ? (
                    <div className="mt-12 bg-black dark:bg-white text-white dark:text-black p-8 md:p-12 relative overflow-hidden group hover:bg-gray-900 dark:hover:bg-gray-100 transition-colors cursor-pointer">
                        <Link to={`/article/${nextModule.nextId}`} className="block relative z-10">
                            <div className="flex items-center gap-2 text-accent-yellow dark:text-blue-600 text-xs font-bold uppercase tracking-widest mb-4">
                                <CheckCircle size={16} /> Module Complete • Up Next
                            </div>
                            <div className="flex items-end justify-between gap-4">
                                <h2 className="text-3xl md:text-5xl font-display font-bold leading-tight group-hover:underline decoration-accent-yellow underline-offset-8">
                                    {nextModule.title}
                                </h2>
                                <ArrowRight size={48} className="text-accent-yellow dark:text-blue-600 group-hover:translate-x-4 transition-transform" />
                            </div>
                        </Link>
                         <div className="absolute -right-10 -bottom-10 opacity-10 text-gray-500">
                             <Layers size={200} />
                         </div>
                    </div>
                ) : (
                    // End of Path or Single Article
                     <div className="mt-12 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-8 text-center">
                        <h3 className="font-display font-bold text-2xl mb-2 dark:text-white">&ldquo;You&apos;ve reached the end.&rdquo;</h3>
                        <p className="text-gray-500 dark:text-gray-400 font-serif mb-6">Explore the library to find your next topic.</p>
                        <Link to="/" className="inline-block bg-black dark:bg-white text-white dark:text-black px-8 py-3 font-bold hover:bg-accent-yellow dark:hover:bg-gray-200 hover:text-black transition-colors">
                            Back to Library
                        </Link>
                     </div>
                )}
            </div>
          </motion.div>

          <DiscussionSidebar 
            variant="mobile"
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            articleId={article.id}
            comments={annotations.comments}
            citations={annotations.citations}
            highlightedId={activeAnnotationId}
          />
          
          <AnimatePresence>
            {isCompassOpen && (
                <>
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsCompassOpen(false)}
                        className="fixed inset-0 bg-black/20 z-40 backdrop-blur-sm"
                    />
                    <motion.div 
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed right-0 top-0 bottom-0 w-full md:w-[500px] bg-white dark:bg-gray-900 z-50 shadow-2xl"
                    >
                         <KnowledgeCompass currentArticle={article} onClose={() => setIsCompassOpen(false)} allArticles={allArticles} learningPaths={learningPaths} />
                    </motion.div>
                </>
            )}
          </AnimatePresence>
      </div>

      <SelectionMenu 
        position={selectionPos} 
        selectedText={selectedText} 
        onClear={() => setSelectionPos(null)}
        onOpenModal={handleOpenModal}
      />

      <InteractionModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        mode={modalMode} 
        selectedText={selectedText} 
        articleId={article.id}
      />
    </div>
  );
};
