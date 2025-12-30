import React, { useState } from "react";
import { HashRouter as Router, Routes, Route } from "react-router-dom";
import { Layout } from "./src/components/Layout";
import { Home } from "./src/pages/Home";
import { ArticlePage } from "./src/pages/ArticlePage";
import { TagPage } from "./src/pages/TagPage";
import { ProfilePage } from "./src/pages/ProfilePage";
import { LearningPathPage } from "./src/pages/LearningPathPage";
import { SettingsPage } from "./src/pages/SettingsPage";
import { SearchOverlay } from "./src/components/SearchOverlay";
import { ErrorBoundary } from "./src/components/ErrorBoundary";

const App: React.FC = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <ErrorBoundary>
      <Router>
        <Layout onSearchClick={() => setIsSearchOpen(true)}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/article/:id" element={<ArticlePage />} />
            <Route path="/tag/:tag" element={<TagPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/path/:id" element={<LearningPathPage />} />
          </Routes>
        </Layout>
        <SearchOverlay
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
        />
      </Router>
    </ErrorBoundary>
  );
};

export default App;
