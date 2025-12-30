import React, { useEffect, type ReactNode } from 'react';
import { createConnectTransport } from '@connectrpc/connect-web';
import { TransportProvider } from '@connectrpc/connect-query';

interface ConnectProviderProps {
  children: ReactNode;
  baseUrl?: string;
}

/**
 * ConnectProvider sets up the ConnectRPC transport for making API calls.
 */
export const ConnectProvider: React.FC<ConnectProviderProps> = ({
  children,
  baseUrl = (globalThis as { VITE_API_BASE_URL?: string }).VITE_API_BASE_URL || 'http://localhost:8080'
}) => {
  // Create the transport for ConnectRPC
  const transport = createConnectTransport({
    baseUrl,
    interceptors: [
      (next) => (req) => {
        return next(req).catch((err) => {
          // AbortError is expected when components unmount - don't log it
          if (err.name === 'AbortError') {
            throw err;
          }
          // Log other errors
          console.error(`RPC error [${req.method.name}]:`, err.message);
          throw err;
        });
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
