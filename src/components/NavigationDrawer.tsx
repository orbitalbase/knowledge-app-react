import React from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  BookOpen,
  LogOut,
  Settings,
  Bookmark,
} from "lucide-react";
import { useStore } from "../context/StoreContext";

interface NavigationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const { user, logout } = useStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed left-0 top-0 bottom-0 w-[300px] bg-white dark:bg-black border-r border-gray-200 dark:border-gray-800 z-[60] p-6 flex flex-col"
          >
            <div className="flex justify-between items-center mb-12">
              <div className="flex items-center gap-2">
                <div className="bg-black dark:bg-white text-white dark:text-black p-1.5 rounded-sm">
                  <BookOpen size={20} strokeWidth={3} />
                </div>
                <span className="font-display font-bold text-xl tracking-tight dark:text-white">
                  BoldConnect.
                </span>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full dark:text-white"
              >
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 space-y-8">
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
                  Menu
                </h4>
                <Link
                  to="/"
                  onClick={onClose}
                  className="block text-2xl font-display font-bold hover:text-gray-600 dark:text-white dark:hover:text-gray-300 transition-colors"
                >
                  Home
                </Link>
                <Link
                  to="/profile"
                  onClick={onClose}
                  className="block text-2xl font-display font-bold hover:text-gray-600 dark:text-white dark:hover:text-gray-300 transition-colors"
                >
                  Library
                </Link>
                <Link
                  to="/learning-paths"
                  onClick={onClose}
                  className="block text-2xl font-display font-bold hover:text-gray-600 dark:text-white dark:hover:text-gray-300 transition-colors"
                >
                  Syllabus
                </Link>
              </div>

              {user && (
                <div className="space-y-4 pt-8 border-t border-gray-100 dark:border-gray-800">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
                    Your Account
                  </h4>
                  <Link
                    to="/profile"
                    onClick={onClose}
                    className="flex items-center gap-3 text-lg font-medium hover:text-black dark:text-gray-300 dark:hover:text-white"
                  >
                    <Bookmark size={20} /> Saved Items
                  </Link>
                  <Link
                    to="/settings"
                    onClick={onClose}
                    className="flex items-center gap-3 text-lg font-medium hover:text-black dark:text-gray-300 dark:hover:text-white"
                  >
                    <Settings size={20} /> Settings
                  </Link>
                </div>
              )}
            </div>

            <div className="pt-8 border-t border-gray-100 dark:border-gray-800">
              {user ? (
                <div className="flex items-center gap-3">
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-10 h-10 rounded-full border border-gray-200"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold truncate dark:text-white">
                      {user.name}
                    </p>
                    <button
                      onClick={() => {
                        logout();
                        onClose();
                      }}
                      className="text-xs text-red-500 hover:underline flex items-center gap-1"
                    >
                      <LogOut size={12} /> Sign out
                    </button>
                  </div>
                </div>
              ) : (
                <button className="w-full bg-black dark:bg-white text-white dark:text-black font-bold py-3 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors">
                  Sign In / Register
                </button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
