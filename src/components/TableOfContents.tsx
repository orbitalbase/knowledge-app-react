
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { List, ChevronDown } from 'lucide-react';

interface Heading {
  id: string;
  text: string;
  level: number;
}

export const TableOfContents: React.FC = () => {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    // 1. Find all headings inside the article content
    const articleBody = document.querySelector('.prose');
    if (!articleBody) return;

    const elements = Array.from(articleBody.querySelectorAll('h2, h3'));
    const idMap: Heading[] = elements.map((elem, index) => {
      // Assign ID if missing
      if (!elem.id) {
        elem.id = `section-${index}`;
      }
      return {
        id: elem.id,
        text: (elem.textContent || '').slice(0, 50), // Truncate long headers
        level: Number(elem.tagName.substring(1))
      };
    });

    setHeadings(idMap);

    // 2. Setup Intersection Observer for scroll highlighting
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-20% 0px -35% 0px' }
    );

    elements.forEach((elem) => observer.observe(elem));

    return () => observer.disconnect();
  }, []);

  if (headings.length < 2) return null;

  return (
    <>
        {/* Desktop Sticky Sidebar */}
        <nav className="hidden xl:block absolute left-[-240px] top-0 h-full">
            <div className="sticky top-32 w-52">
                <h4 className="font-bold text-xs uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-4 flex items-center gap-2">
                    <List size={12} /> Contents
                </h4>
                <ul className="space-y-3 border-l border-gray-200 dark:border-gray-800">
                    {headings.map((heading) => (
                        <li key={heading.id} className={`pl-4 relative ${heading.level === 3 ? 'ml-2' : ''}`}>
                             <a 
                                href={`#${heading.id}`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    document.getElementById(heading.id)?.scrollIntoView({ behavior: 'smooth' });
                                }}
                                className={`block text-xs transition-colors duration-200 leading-relaxed ${activeId === heading.id ? 'font-bold text-black dark:text-white' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}
                             >
                                {activeId === heading.id && (
                                    <motion.div 
                                        layoutId="toc-active"
                                        className="absolute -left-[1px] top-0 bottom-0 w-0.5 bg-black dark:bg-white"
                                    />
                                )}
                                {heading.text}
                             </a>
                        </li>
                    ))}
                </ul>
            </div>
        </nav>

        {/* Mobile Toggle (Floating Action Button) */}
        <div className="xl:hidden fixed bottom-6 left-6 z-30">
             <button 
                onClick={() => setIsMobileOpen(true)}
                className="bg-black dark:bg-white text-white dark:text-black shadow-xl w-12 h-12 rounded-full flex items-center justify-center hover:scale-110 transition-transform active:scale-95"
                aria-label="Table of Contents"
             >
                <List size={20} />
             </button>
        </div>

        {/* Mobile Bottom Sheet Drawer */}
        <AnimatePresence>
            {isMobileOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsMobileOpen(false)}
                        className="xl:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
                    />

                    {/* Bottom Sheet */}
                    <motion.div
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="xl:hidden fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 rounded-t-2xl shadow-2xl max-h-[70vh] flex flex-col"
                    >
                        {/* Drag Handle & Header */}
                        <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between shrink-0">
                            <h4 className="font-bold text-sm uppercase tracking-widest text-gray-500 dark:text-gray-400 flex items-center gap-2">
                                <List size={14} /> In this article
                            </h4>
                            <button onClick={() => setIsMobileOpen(false)} className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full">
                                <ChevronDown size={16} className="text-black dark:text-white" />
                            </button>
                        </div>

                        {/* Scrollable List */}
                        <div className="overflow-y-auto p-6 pb-8 custom-scrollbar">
                             <ul className="space-y-4">
                                {headings.map((heading) => (
                                    <li key={heading.id} className={`${heading.level === 3 ? 'ml-4' : ''}`}>
                                        <a 
                                            href={`#${heading.id}`}
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setIsMobileOpen(false);
                                                document.getElementById(heading.id)?.scrollIntoView({ behavior: 'smooth' });
                                            }}
                                            className={`block text-base py-1 ${activeId === heading.id ? 'font-bold text-black dark:text-white border-l-2 border-accent-yellow pl-3' : 'text-gray-600 dark:text-gray-400 pl-3.5 border-l-2 border-transparent'}`}
                                        >
                                            {heading.text}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    </>
  );
};
