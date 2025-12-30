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
  getQuiz,
  createComment,
  createLike,
  deleteLike,
  deleteComment,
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
 * Hook to fetch a quiz by ID
 * @param id - The quiz ID
 * @param options - Optional React Query options
 */
export function useGetQuiz(id: string, options?: { enabled?: boolean }) {
  const transport = useTransport();

  return useQuery(
    getQuiz,
    { id },
    {
      transport,
      enabled: options?.enabled !== false && !!id,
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
 * Hook to create a like
 */
export function useCreateLike() {
  const transport = useTransport();

  return useMutation(createLike, {
    transport,
  });
}

/**
 * Hook to delete a like
 */
export function useDeleteLike() {
  const transport = useTransport();

  return useMutation(deleteLike, {
    transport,
  });
}

/**
 * Hook to delete a comment
 */
export function useDeleteComment() {
  const transport = useTransport();

  return useMutation(deleteComment, {
    transport,
  });
}
