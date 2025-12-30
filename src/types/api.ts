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

// Enums (must be exported as values, not types)
export { Category, Difficulty } from '@knowledge-system/shared/knowledge';

export type {
  // Learning path service types
  LearningPath,
  SyllabusNode,
  PathUpdate,
  GetLearningPathRequest,
  ListLearningPathsRequest,
  ListLearningPathsResponse,
  CreateLearningPathRequest,
  UpdateLearningPathRequest,
  DeleteLearningPathRequest,
} from '@knowledge-system/shared/learning-path';

// Enums (must be exported as values, not types)
export { NodeStatus, NodeType } from '@knowledge-system/shared/learning-path';

export type {
  // Quiz service types
  Quiz,
  QuizQuestion,
  QuizResult,
  GetQuizRequest,
  SubmitQuizResultRequest,
  GetQuizResultsRequest,
  GetQuizResultsResponse,
} from '@knowledge-system/shared/quiz';

export type {
  // Interaction service types
  User,
  Comment,
  Bookmark,
  Citation,
  GetUserRequest,
  CreateBookmarkRequest,
  DeleteBookmarkRequest,
  ListBookmarksRequest,
  ListBookmarksResponse,
  CreateCommentRequest,
  ListCommentsRequest,
  ListCommentsResponse,
  CreateCitationRequest,
  ListCitationsRequest,
  ListCitationsResponse,
} from '@knowledge-system/shared/interaction';

// Enums (must be exported as values, not types)
export { CitationType } from '@knowledge-system/shared/interaction';

// ConnectQuery service methods - Knowledge
export {
  getArticle,
  listArticles,
  searchArticles,
  createArticle,
  updateArticle,
  deleteArticle,
} from '@knowledge-system/shared/knowledge-connect';

// ConnectQuery service methods - Learning Path
export {
  getLearningPath,
  listLearningPaths,
  createLearningPath,
  updateLearningPath,
  deleteLearningPath,
} from '@knowledge-system/shared/learning-path-connect';

// ConnectQuery service methods - Quiz
export {
  getQuiz,
  submitQuizResult,
  getQuizResults,
} from '@knowledge-system/shared/quiz-connect';

// ConnectQuery service methods - Interaction
export {
  getUser,
  createBookmark,
  deleteBookmark,
  listBookmarks,
  createComment,
  listComments,
  createCitation,
  listCitations,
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
