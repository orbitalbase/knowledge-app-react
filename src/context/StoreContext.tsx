import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { create } from '@bufbuild/protobuf';
import type { User, Comment, Citation, Bookmark } from '@knowledge-system/shared/interaction';
import type { QuizResult } from '@knowledge-system/shared/quiz';
import { CitationType, UserSchema, CommentSchema, CitationSchema, BookmarkSchema } from '@knowledge-system/shared/interaction';
import { QuizResultSchema } from '@knowledge-system/shared/quiz';

interface StoreContextType {
  user: User | null;
  login: (name: string, interests?: string[]) => void;
  updateInterests: (interests: string[]) => void;
  logout: () => void;
  comments: Comment[];
  citations: Citation[];
  bookmarks: Bookmark[];
  readArticles: string[];
  recentSearches: string[];
  quizResults: QuizResult[];
  addComment: (articleId: string, content: string, selectedText?: string) => void;
  addCitation: (articleId: string, selectedText: string, url: string, title: string, type: CitationType) => void;
  toggleBookmark: (articleId: string) => void;
  isBookmarked: (articleId: string) => boolean;
  markAsRead: (articleId: string) => void;
  hasRead: (articleId: string) => boolean;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  submitQuizResult: (result: Omit<QuizResult, 'id' | 'date' | 'userId'>) => void;
  getArticleAnnotations: (articleId: string) => { comments: Comment[], citations: Citation[] };
  getUserData: (userId: string) => { comments: Comment[], citations: Citation[], bookmarks: Bookmark[], quizResults: QuizResult[] };
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

// Mock initial data
const INITIAL_CITATIONS: Citation[] = [
  create(CitationSchema, {
    id: 'c1',
    articleId: '1',
    userId: 'u1',
    selectedText: 'Cognitive Cost of Clutter',
    url: 'https://www.youtube.com/watch?v=s7wmiS2mSxs',
    title: 'Cognitive Load Theory Explained',
    type: CitationType.YOUTUBE,
    createdAt: BigInt(Date.now())
  })
];

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [citations, setCitations] = useState<Citation[]>(INITIAL_CITATIONS);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [readArticles, setReadArticles] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);

  // Load from local storage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('bold_user');
    if (storedUser) setUser(JSON.parse(storedUser));

    const storedReads = localStorage.getItem('bold_read_history');
    if (storedReads) setReadArticles(JSON.parse(storedReads));

    const storedSearches = localStorage.getItem('bold_recent_searches');
    if (storedSearches) setRecentSearches(JSON.parse(storedSearches));

    const storedQuizzes = localStorage.getItem('bold_quiz_results');
    if (storedQuizzes) {
      // Parse and convert date strings back to BigInt for protobuf
      const parsed = JSON.parse(storedQuizzes);
      const results = parsed.map((r: any) => ({
        ...r,
        date: BigInt(r.date)
      }));
      setQuizResults(results);
    }
  }, []);

  const login = useCallback((name: string, interests: string[] = []) => {
    const newUser = create(UserSchema, {
      id: Date.now().toString(),
      name,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${name}&backgroundColor=0a0a0a&textColor=ffffff`,
      interests
    });
    setUser(newUser);
    localStorage.setItem('bold_user', JSON.stringify(newUser));
  }, []);

  const updateInterests = useCallback((interests: string[]) => {
    setUser(prev => {
      if(!prev) return null;
      const updatedUser = { ...prev, interests };
      localStorage.setItem('bold_user', JSON.stringify(updatedUser));
      return updatedUser;
    });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('bold_user');
  }, []);

  const addComment = useCallback((articleId: string, content: string, selectedText?: string) => {
    if (!user) return;
    const newComment = create(CommentSchema, {
      id: Date.now().toString(),
      articleId,
      userId: user.id,
      selectedText,
      content,
      createdAt: BigInt(Date.now())
    });
    setComments(prev => [newComment, ...prev]);
  }, [user]);

  const addCitation = useCallback((articleId: string, selectedText: string, url: string, title: string, type: CitationType) => {
    if (!user) return;
    const newCitation = create(CitationSchema, {
      id: Date.now().toString(),
      articleId,
      userId: user.id,
      selectedText,
      url,
      title,
      type,
      createdAt: BigInt(Date.now())
    });
    setCitations(prev => [newCitation, ...prev]);
  }, [user]);

  const toggleBookmark = useCallback((articleId: string) => {
    if (!user) return;
    setBookmarks(prev => {
      const exists = prev.find(b => b.articleId === articleId && b.userId === user.id);
      if (exists) {
        return prev.filter(b => b !== exists);
      } else {
        return [...prev, create(BookmarkSchema, {
          userId: user.id,
          articleId,
          createdAt: BigInt(Date.now())
        })];
      }
    });
  }, [user]);

  const isBookmarked = useCallback((articleId: string) => {
    if (!user) return false;
    return bookmarks.some(b => b.articleId === articleId && b.userId === user.id);
  }, [user, bookmarks]);

  const markAsRead = useCallback((articleId: string) => {
    setReadArticles(prev => {
      if (!prev.includes(articleId)) {
        const newHistory = [...prev, articleId];
        localStorage.setItem('bold_read_history', JSON.stringify(newHistory));
        return newHistory;
      }
      return prev;
    });
  }, []);

  const hasRead = useCallback((articleId: string) => readArticles.includes(articleId), [readArticles]);

  const addRecentSearch = useCallback((query: string) => {
    setRecentSearches(prev => {
      const newSearches = [query, ...prev.filter(s => s !== query)].slice(0, 5);
      localStorage.setItem('bold_recent_searches', JSON.stringify(newSearches));
      return newSearches;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    localStorage.removeItem('bold_recent_searches');
  }, []);

  const submitQuizResult = useCallback((result: Omit<QuizResult, 'id' | 'date' | 'userId'>) => {
    if (!user) return;
    setQuizResults(prev => {
      const newResult = create(QuizResultSchema, {
        ...result,
        id: Date.now().toString(),
        userId: user.id,
        date: BigInt(Date.now())
      });
      const updatedResults = [newResult, ...prev];
      // Convert BigInt to string for localStorage serialization
      const serialized = updatedResults.map(r => ({
        ...r,
        date: r.date.toString()
      }));
      localStorage.setItem('bold_quiz_results', JSON.stringify(serialized));
      return updatedResults;
    });
  }, [user]);

  const getArticleAnnotations = useCallback((articleId: string) => {
    return {
      comments: comments.filter(c => c.articleId === articleId),
      citations: citations.filter(c => c.articleId === articleId)
    };
  }, [comments, citations]);

  const getUserData = useCallback((userId: string) => {
    return {
      comments: comments.filter(c => c.userId === userId),
      citations: citations.filter(c => c.userId === userId),
      bookmarks: bookmarks.filter(b => b.userId === userId),
      quizResults: quizResults.filter(q => q.userId === userId)
    };
  }, [comments, citations, bookmarks, quizResults]);

  return (
    <StoreContext.Provider value={{
      user,
      login,
      updateInterests,
      logout,
      comments,
      citations,
      bookmarks,
      readArticles,
      recentSearches,
      quizResults,
      addComment,
      addCitation,
      toggleBookmark,
      isBookmarked,
      markAsRead,
      hasRead,
      addRecentSearch,
      clearRecentSearches,
      submitQuizResult,
      getArticleAnnotations,
      getUserData
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within a StoreProvider');
  return context;
};
