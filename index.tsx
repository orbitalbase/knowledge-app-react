import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { StoreProvider } from "./src/context/StoreContext";
import { ApiProviders } from "./src/providers";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ApiProviders>
      <StoreProvider>
        <App />
      </StoreProvider>
    </ApiProviders>
  </React.StrictMode>,
);
