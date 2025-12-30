import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, X } from 'lucide-react';

interface ResumeReadingToastProps {
  isVisible: boolean;
  progress: number;
  onResume: () => void;
  onDismiss: () => void;
}

export const ResumeReadingToast: React.FC<ResumeReadingToastProps> = ({ 
  isVisible, 
  progress, 
  onResume, 
  onDismiss 
}) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2"
        >
          <div className="bg-bold-black dark:bg-white text-white dark:text-black rounded-full shadow-2xl pl-1 pr-1 py-1 flex items-center gap-3">
             <button 
                onClick={onResume}
                className="flex items-center gap-2 pl-3 py-1 text-sm font-bold hover:opacity-80 transition-opacity"
             >
                <RotateCcw size={14} />
                <span>Resume from {Math.round(progress * 100)}%</span>
             </button>
             <div className="w-px h-4 bg-gray-700 dark:bg-gray-300"></div>
             <button 
                onClick={onDismiss} 
                className="p-1.5 hover:bg-gray-800 dark:hover:bg-gray-200 rounded-full transition-colors"
             >
                <X size={14} />
             </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};