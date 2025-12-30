
export interface Author {
  name: string;
  avatar: string;
  role: string;
}

export type Category = 'Deep Dive' | 'Quick Tip' | 'Opinion' | 'News' | 'Case Study' | 'Fundamental';

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  content: string; // HTML string or markdown text
  author: Author;
  date: string;
  readTime: string; // e.g., "5 min read"
  tags: string[];
  imageUrl?: string; 
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  category: Category;
  prerequisites?: string[]; 
  relatedIds?: string[]; 
}

// --- New Syllabus / Learning Path Architecture ---

export type NodeStatus = 'stable' | 'new' | 'updated' | 'archived';

export interface SyllabusNode {
    id: string;
    title: string;
    description?: string;
    type: 'core' | 'branch' | 'resource';
    status: NodeStatus;
    
    // Manual Curation: The "Must Read" fundamental articles
    curatedArticleIds: string[];
    
    // Dynamic Scaling: Automatically pull latest articles with these tags
    dynamicTags?: string[]; 
    
    // Branching: Sub-paths or divergences
    children?: SyllabusNode[];
}

export interface PathUpdate {
    date: string;
    description: string;
    nodeId?: string; // Which part was updated
}

export interface LearningPath {
    id: string;
    title: string;
    description: string;
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
    lastUpdated: string;
    totalTime: string;
    coverImage?: string;
    
    // The Syllabus Tree
    syllabus: SyllabusNode[];
    
    // The Changelog
    updates: PathUpdate[];
}

export type SearchState = {
  isOpen: boolean;
  query: string;
}

// --- Quiz Types ---

export interface QuizQuestion {
    id: string;
    text: string;
    options: string[];
    correctIndex: number;
}

export interface Quiz {
    id: string;
    articleId: string;
    title: string;
    description?: string;
    timeLimitSeconds: number; // e.g., 60 for 1 minute
    questions: QuizQuestion[];
}

export interface QuizResult {
    id: string;
    quizId: string;
    articleId: string;
    userId: string;
    score: number; // Correct count
    totalQuestions: number;
    timeTakenSeconds: number;
    date: number;
}

// --- Interaction Types ---

export interface User {
  id: string;
  name: string;
  avatar: string;
  interests: string[]; // Added interests for personalization
}

export type CitationType = 'youtube' | 'substack' | 'web';

export interface Citation {
  id: string;
  articleId: string;
  userId: string;
  selectedText: string; 
  url: string;
  title: string; 
  type: CitationType;
  createdAt: number;
}

export interface Comment {
  id: string;
  articleId: string;
  userId: string;
  selectedText?: string; 
  content: string;
  createdAt: number;
}

export interface Bookmark {
  userId: string;
  articleId: string;
  createdAt: number;
}