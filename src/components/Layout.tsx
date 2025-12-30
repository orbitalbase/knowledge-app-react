
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Menu, BookOpen, Sun, Moon } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { TopicRail } from './TopicRail';
import { NavigationDrawer } from './NavigationDrawer';
import { OnboardingFlow } from './OnboardingFlow';

interface LayoutProps {
  children: React.ReactNode;
  onSearchClick: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, onSearchClick }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { user } = useStore();

  // Load Theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('bold_theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        setIsDarkMode(true);
        document.documentElement.classList.add('dark');
    } else {
        setIsDarkMode(false);
        document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
      if (isDarkMode) {
          document.documentElement.classList.remove('dark');
          localStorage.setItem('bold_theme', 'light');
          setIsDarkMode(false);
      } else {
          document.documentElement.classList.add('dark');
          localStorage.setItem('bold_theme', 'dark');
          setIsDarkMode(true);
      }
  };

  const handleLoginClick = () => {
      setIsOnboardingOpen(true);
  }

  return (
    <div className="min-h-screen flex flex-col bg-off-white dark:bg-black text-bold-black dark:text-off-white font-sans selection:bg-bold-black selection:text-white transition-colors duration-300">
      {/* 1. Slim Header */}
      <nav className="sticky top-0 z-40 bg-white dark:bg-black border-b border-gray-200 dark:border-gray-800 transition-colors h-16">
        <div className="max-w-[1400px] mx-auto px-4 md:px-6 h-full flex items-center justify-between">
            {/* Left: Menu & Logo */}
            <div className="flex items-center gap-4">
                <button 
                    onClick={() => setIsDrawerOpen(true)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors dark:text-white"
                >
                    <Menu size={24} />
                </button>
                <Link to="/" className="flex items-center gap-2 group">
                    <div className="bg-bold-black dark:bg-white text-white dark:text-black p-1 rounded-sm group-hover:rotate-12 transition-transform duration-300">
                        <BookOpen size={18} strokeWidth={3} />
                    </div>
                    <span className="font-display font-bold text-xl tracking-tight hidden md:inline">BoldConnect.</span>
                </Link>
            </div>

            {/* Right: Search, Theme, Profile */}
            <div className="flex items-center gap-2 md:gap-4">
                 <button 
                    onClick={onSearchClick}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors dark:text-white"
                    title="Search"
                >
                    <Search size={20} />
                </button>
                
                <button 
                    onClick={toggleTheme}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors dark:text-white"
                >
                    {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                </button>

                <div className="h-6 w-px bg-gray-200 dark:bg-gray-800 mx-2"></div>

                {user ? (
                   <Link to="/profile" className="flex items-center gap-2">
                       <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full border border-gray-200 hover:border-black dark:border-gray-700 dark:hover:border-white transition-colors" />
                   </Link>
                ) : (
                    <button 
                        onClick={handleLoginClick}
                        className="bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded-full text-sm font-bold hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors"
                    >
                        Sign In
                    </button>
                )}
            </div>
        </div>
      </nav>

      {/* 2. Topic Rail (Sticky below header) */}
      <TopicRail />

      {/* 3. Navigation Drawer (Slide-out) */}
      <NavigationDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />

      {/* 4. Onboarding Overlay */}
      <OnboardingFlow isOpen={isOnboardingOpen} onClose={() => setIsOnboardingOpen(false)} />

      {/* Main Content */}
      <main className="flex-grow w-full max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800 py-12 bg-white dark:bg-black transition-colors">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <span className="font-display font-bold text-xl block mb-2 dark:text-white">BoldConnect.</span>
            <p className="text-gray-500 dark:text-gray-400 text-sm max-w-xs">
              A space for learning, connecting, and growing. Minimalist design for maximum focus.
            </p>
          </div>
          <div className="flex gap-6 text-sm font-medium text-gray-600 dark:text-gray-400">
            <a href="#" className="hover:text-black dark:hover:text-white">Twitter</a>
            <a href="#" className="hover:text-black dark:hover:text-white">LinkedIn</a>
            <a href="#" className="hover:text-black dark:hover:text-white">RSS</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
