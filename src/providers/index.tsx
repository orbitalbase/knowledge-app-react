import React, { type ReactNode } from 'react';
import { ConnectProvider } from './ConnectProvider';
import { QueryProvider } from './QueryProvider';

interface ApiProvidersProps {
  children: ReactNode;
  baseUrl?: string;
}

/**
 * ApiProviders combines ConnectProvider and QueryProvider into a single component.
 * This is the main provider that should be used at the root of the application.
 *
 * Usage:
 * ```tsx
 * <ApiProviders baseUrl="http://localhost:8080">
 *   <App />
 * </ApiProviders>
 * ```
 */
export const ApiProviders: React.FC<ApiProvidersProps> = ({
  children,
  baseUrl
}) => {
  return (
    <QueryProvider>
      <ConnectProvider baseUrl={baseUrl}>
        {children}
      </ConnectProvider>
    </QueryProvider>
  );
};

export { ConnectProvider } from './ConnectProvider';
export { QueryProvider } from './QueryProvider';
export default ApiProviders;
