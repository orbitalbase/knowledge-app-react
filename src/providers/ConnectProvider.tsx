import React, { type ReactNode } from 'react';
import { createConnectTransport } from '@connectrpc/connect-web';
import { TransportProvider } from '@connectrpc/connect-query';

interface ConnectProviderProps {
  children: ReactNode;
  baseUrl?: string;
}

/**
 * ConnectProvider sets up the ConnectRPC transport for making API calls.
 * It uses the TransportProvider from @connectrpc/connect-query to enable
 * the useQuery and useMutation hooks to communicate with the backend.
 */
export const ConnectProvider: React.FC<ConnectProviderProps> = ({
  children,
  baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
}) => {
  // Create the transport for ConnectRPC
  const transport = createConnectTransport({
    baseUrl,
    // Use fetch with credentials for cookies
    interceptors: [
      {
        next(next) {
          return async (req) => {
            // Add any custom headers or authentication here
            return next(req);
          };
        },
      },
    ],
  });

  return (
    <TransportProvider transport={transport}>
      {children}
    </TransportProvider>
  );
};

export default ConnectProvider;
