/**
 * API Example Component
 *
 * This component demonstrates how to use the ConnectQuery API hooks
 * to fetch data from the backend. It shows:
 *
 * 1. Using useListArticles to fetch articles
 * 2. Using useGetArticle to fetch a single article
 * 3. Handling loading, error, and success states
 * 4. Using the generated TypeScript types
 *
 * This is an EXAMPLE component showing the proper pattern.
 * You can integrate this pattern into your actual components.
 */

import React from 'react';
import { useListArticles } from '../hooks/useApi';
import type { Article } from '../types/api';
import { Category } from '../types/api';

export const ApiExample: React.FC = () => {
  // Example 1: Fetch a list of articles
  const {
    data: articlesData,
    isLoading: isListLoading,
    isError: isListError,
    error: listError,
  } = useListArticles(
    {
      pageSize: 10,
      category: Category.DEEP_DIVE,
    },
    { enabled: true } // Enable the query
  );

  // Example 2: Fetch a single article by ID
  // Uncomment to test single article fetch
  /*
  const {
    data: articleData,
    isLoading: isArticleLoading,
    isError: isArticleError,
  } = useGetArticle('example-article-id', { enabled: false });
  */

  return (
    <div className="p-6 bg-white dark:bg-gray-900 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-4 text-black dark:text-white">
        ConnectQuery API Example
      </h2>

      {/* Loading State */}
      {isListLoading && (
        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black dark:border-white"></div>
          <span>Loading articles from API...</span>
        </div>
      )}

      {/* Error State */}
      {isListError && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 text-red-700 dark:text-red-400">
          <p className="font-bold">Error loading articles</p>
          <p className="text-sm">{listError?.message || 'Unknown error'}</p>
          <p className="text-xs mt-2">
            Note: This is expected if the backend server is not running.
            Make sure the backend is running at {(globalThis as { VITE_API_BASE_URL?: string }).VITE_API_BASE_URL || 'http://localhost:8080'}
          </p>
        </div>
      )}

      {/* Success State */}
      {!isListLoading && !isListError && articlesData && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Successfully fetched {articlesData.articles.length} articles from the API
            </p>
            {articlesData.nextPageToken && (
              <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 px-2 py-1 rounded">
                More pages available
              </span>
            )}
          </div>

          <div className="space-y-3">
            {articlesData.articles.map((article: Article) => (
              <div
                key={article.id}
                className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:shadow-md transition-shadow"
              >
                <h3 className="font-semibold text-lg text-black dark:text-white">
                  {article.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mt-1">
                  {article.excerpt || article.content?.substring(0, 150)}...
                </p>
                <div className="flex gap-2 mt-3">
                  {article.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-2 py-1 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State (no data) */}
      {!isListLoading && !isListError && (!articlesData || articlesData.articles.length === 0) && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p className="text-lg">No articles found</p>
          <p className="text-sm mt-2">
            The API returned successfully, but there are no articles to display.
          </p>
        </div>
      )}

      {/* Usage Example Code Block */}
      <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
        <h3 className="text-sm font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-3">
          Usage Pattern
        </h3>
        <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-xs">
{`// In your component:
import { useListArticles } from '../hooks/useApi';
import { Category } from '../types/api';

function MyComponent() {
  const { data, isLoading, isError, error } = useListArticles({
    pageSize: 10,
    category: Category.DEEP_DIVE,
  });

  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Error: {error?.message}</div>;

  return (
    <div>
      {data?.articles.map(article => (
        <div key={article.id}>{article.title}</div>
      ))}
    </div>
  );
}`}
        </pre>
      </div>
    </div>
  );
};

export default ApiExample;
