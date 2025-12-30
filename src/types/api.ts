/**
 * API Types
 *
 * This file re-exports all types from the shared package for convenience.
 * It also provides type definitions for the API hooks and responses.
 */

// Message types from proto definitions
export type {
  // Knowledge service types
  Article,
  Author,
  GetArticleRequest,
  ListArticlesRequest,
  ListArticlesResponse,
  SearchArticlesRequest,
  CreateArticleRequest,
  UpdateArticleRequest,
  DeleteArticleRequest,
} from '@knowledge-system/shared/knowledge';

export type {
  // Learning path service types
  LearningPath,
  Step,
  GetLearningPathRequest,
  ListLearningPathsRequest,
  ListLearningPathsResponse,
} from '@knowledge-system/shared/learning-path';

export type {
  // Quiz service types
  Quiz,
  Question,
  Answer,
  GetQuizRequest,
  SubmitAnswerRequest,
  SubmitAnswerResponse,
} from '@knowledge-system/shared/quiz';

export type {
  // Interaction service types
  Comment,
  Like,
  CreateCommentRequest,
  CreateLikeRequest,
} from '@knowledge-system/shared/interaction';

// ConnectQuery service methods
export {
  getArticle,
  listArticles,
  searchArticles,
  createArticle,
  updateArticle,
  deleteArticle,
} from '@knowledge-system/shared/knowledge-connect';

export {
  getLearningPath,
  listLearningPaths,
  createLearningPath,
  updateLearningPath,
  deleteLearningPath,
} from '@knowledge-system/shared/learning-path-connect';

export {
  getQuiz,
  submitAnswer,
  startQuiz,
} from '@knowledge-system/shared/quiz-connect';

export {
  createComment,
  createLike,
  deleteComment,
  deleteLike,
} from '@knowledge-system/shared/interaction-connect';

/**
 * Helper type for API hook responses
 */
export interface ApiResult<T> {
  data: T | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * Helper type for API mutation responses
 */
export interface ApiMutationResult<TData, TError, TVariables> {
  data: TData | undefined;
  isLoading: boolean;
  isError: boolean;
  error: TError | null;
  mutate: (variables: TVariables) => void;
  mutateAsync: (variables: TVariables) => Promise<TData>;
  reset: () => void;
}

/**
 * Enum for article categories (from proto)
 */
export enum Category {
  CATEGORY_UNSPECIFIED = 0,
  CATEGORY_DEEP_DIVE = 1,
  CATEGORY_QUICK_TIP = 2,
  CATEGORY_OPINION = 3,
  CATEGORY_NEWEST = 4,
  CATEGORY_CASE_STUDY = 5,
  CATEGORY_FUNDAMENTAL = 6,
}

/**
 * Enum for article difficulty (from proto)
 */
export enum Difficulty {
  DIFFICULTY_UNSPECIFIED = 0,
  DIFFICULTY_BEGINNER = 1,
  DIFFICULTY_INTERMEDIATE = 2,
  DIFFICULTY_ADVANCED = 3,
}
