/**
 * API Hooks
 *
 * Custom hooks that wrap ConnectRPC's useQuery and useMutation
 * for type-safe API calls to the backend.
 */

import { useQuery, useMutation } from '@connectrpc/connect-query';
import { useTransport } from '@connectrpc/connect-query';
import type {
  ListArticlesRequest,
  SearchArticlesRequest,
  ListLearningPathsRequest,
  ListBookmarksRequest,
  ListCommentsRequest,
  ListCitationsRequest,
  GetQuizResultsRequest,
} from '../types/api';

// Re-export service methods from types
import {
  getArticle,
  listArticles,
  searchArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  getLearningPath,
  listLearningPaths,
  createLearningPath,
  updateLearningPath,
  deleteLearningPath,
  getQuiz,
  submitQuizResult,
  getQuizResults,
  getUser,
  createBookmark,
  deleteBookmark,
  listBookmarks,
  createComment,
  listComments,
  createCitation,
  listCitations,
} from '../types/api';

/**
 * Hook to fetch a single article by ID
 * @param id - The article ID
 * @param options - Optional React Query options
 */
export function useGetArticle(id: string, options?: { enabled?: boolean }) {
  const transport = useTransport();

  return useQuery(
    getArticle,
    { id },
    {
      transport,
      enabled: options?.enabled !== false && !!id,
    }
  );
}

/**
 * Hook to fetch a list of articles with optional filters
 * @param request - The list articles request parameters
 * @param options - Optional React Query options
 */
export function useListArticles(
  request: Partial<ListArticlesRequest> = {},
  options?: { enabled?: boolean }
) {
  const transport = useTransport();

  return useQuery(
    listArticles,
    request as ListArticlesRequest,
    {
      transport,
      enabled: options?.enabled !== false,
    }
  );
}

/**
 * Hook to search articles by query
 * @param request - The search request parameters
 * @param options - Optional React Query options
 */
export function useSearchArticles(
  request: Partial<SearchArticlesRequest>,
  options?: { enabled?: boolean }
) {
  const transport = useTransport();

  return useQuery(
    searchArticles,
    request as SearchArticlesRequest,
    {
      transport,
      enabled: options?.enabled !== false && !!request.query,
    }
  );
}

/**
 * Hook to create a new article
 */
export function useCreateArticle() {
  const transport = useTransport();

  return useMutation(createArticle, {
    transport,
  });
}

/**
 * Hook to update an existing article
 */
export function useUpdateArticle() {
  const transport = useTransport();

  return useMutation(updateArticle, {
    transport,
  });
}

/**
 * Hook to delete an article
 */
export function useDeleteArticle() {
  const transport = useTransport();

  return useMutation(deleteArticle, {
    transport,
  });
}

/**
 * Hook to fetch a single learning path by ID
 * @param id - The learning path ID
 * @param options - Optional React Query options
 */
export function useGetLearningPath(id: string, options?: { enabled?: boolean }) {
  const transport = useTransport();

  return useQuery(
    getLearningPath,
    { id },
    {
      transport,
      enabled: options?.enabled !== false && !!id,
    }
  );
}

/**
 * Hook to fetch a list of learning paths
 * @param request - The list learning paths request parameters
 * @param options - Optional React Query options
 */
export function useListLearningPaths(
  request: Partial<ListLearningPathsRequest> = {},
  options?: { enabled?: boolean }
) {
  const transport = useTransport();

  return useQuery(
    listLearningPaths,
    request as ListLearningPathsRequest,
    {
      transport,
      enabled: options?.enabled !== false,
    }
  );
}

/**
 * Hook to create a learning path
 */
export function useCreateLearningPath() {
  const transport = useTransport();

  return useMutation(createLearningPath, {
    transport,
  });
}

/**
 * Hook to update a learning path
 */
export function useUpdateLearningPath() {
  const transport = useTransport();

  return useMutation(updateLearningPath, {
    transport,
  });
}

/**
 * Hook to delete a learning path
 */
export function useDeleteLearningPath() {
  const transport = useTransport();

  return useMutation(deleteLearningPath, {
    transport,
  });
}

/**
 * Hook to fetch a quiz by article ID
 * @param articleId - The article ID to get quiz for
 * @param options - Optional React Query options
 */
export function useGetQuiz(articleId: string, options?: { enabled?: boolean }) {
  const transport = useTransport();

  return useQuery(
    getQuiz,
    { articleId },
    {
      transport,
      enabled: options?.enabled !== false && !!articleId,
    }
  );
}

/**
 * Hook to submit a quiz result
 */
export function useSubmitQuizResult() {
  const transport = useTransport();

  return useMutation(submitQuizResult, {
    transport,
  });
}

/**
 * Hook to get quiz results for a user
 * @param request - The get quiz results request parameters
 * @param options - Optional React Query options
 */
export function useGetQuizResults(
  request: Partial<GetQuizResultsRequest> = {},
  options?: { enabled?: boolean }
) {
  const transport = useTransport();

  return useQuery(
    getQuizResults,
    request as GetQuizResultsRequest,
    {
      transport,
      enabled: options?.enabled !== false && !!request.userId,
    }
  );
}

/**
 * Hook to fetch a user by ID
 * @param id - The user ID
 * @param options - Optional React Query options
 */
export function useGetUser(id: string, options?: { enabled?: boolean }) {
  const transport = useTransport();

  return useQuery(
    getUser,
    { id },
    {
      transport,
      enabled: options?.enabled !== false && !!id,
    }
  );
}

/**
 * Hook to create a bookmark
 */
export function useCreateBookmark() {
  const transport = useTransport();

  return useMutation(createBookmark, {
    transport,
  });
}

/**
 * Hook to delete a bookmark
 */
export function useDeleteBookmark() {
  const transport = useTransport();

  return useMutation(deleteBookmark, {
    transport,
  });
}

/**
 * Hook to list bookmarks for a user
 * @param request - The list bookmarks request parameters
 * @param options - Optional React Query options
 */
export function useListBookmarks(
  request: Partial<ListBookmarksRequest> = {},
  options?: { enabled?: boolean }
) {
  const transport = useTransport();

  return useQuery(
    listBookmarks,
    request as ListBookmarksRequest,
    {
      transport,
      enabled: options?.enabled !== false && !!request.userId,
    }
  );
}

/**
 * Hook to create a comment
 */
export function useCreateComment() {
  const transport = useTransport();

  return useMutation(createComment, {
    transport,
  });
}

/**
 * Hook to list comments for an article
 * @param request - The list comments request parameters
 * @param options - Optional React Query options
 */
export function useListComments(
  request: Partial<ListCommentsRequest> = {},
  options?: { enabled?: boolean }
) {
  const transport = useTransport();

  return useQuery(
    listComments,
    request as ListCommentsRequest,
    {
      transport,
      enabled: options?.enabled !== false && !!request.articleId,
    }
  );
}

/**
 * Hook to create a citation
 */
export function useCreateCitation() {
  const transport = useTransport();

  return useMutation(createCitation, {
    transport,
  });
}

/**
 * Hook to list citations for an article
 * @param request - The list citations request parameters
 * @param options - Optional React Query options
 */
export function useListCitations(
  request: Partial<ListCitationsRequest> = {},
  options?: { enabled?: boolean }
) {
  const transport = useTransport();

  return useQuery(
    listCitations,
    request as ListCitationsRequest,
    {
      transport,
      enabled: options?.enabled !== false && !!request.articleId,
    }
  );
}
