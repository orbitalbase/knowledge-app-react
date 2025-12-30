
import React, { useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

const TOPICS = [
    'Design', 'Engineering', 'Psychology', 'Business', 'Cryptography', 
    'Systems', 'React', 'AI', 'Future', 'Productivity', 'UX', 'Accessibility'
];

export const TopicRail: React.FC = () => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const location = useLocation();

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const amount = 300;
            scrollRef.current.scrollBy({
                left: direction === 'left' ? -amount : amount,
                behavior: 'smooth'
            });
        }
    };

    return (
        <div className="sticky top-16 z-30 bg-white/95 dark:bg-black/95 border-b border-gray-200 dark:border-gray-800 backdrop-blur-sm">
            <div className="max-w-7xl mx-auto px-4 md:px-6 relative flex items-center">
                
                {/* Left Fade/Scroll */}
                <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-white dark:from-black to-transparent z-10 pointer-events-none md:hidden"></div>

                <div 
                    ref={scrollRef}
                    className="flex-1 overflow-x-auto whitespace-nowrap scrollbar-hide py-4 flex items-center gap-2 md:gap-4 px-2"
                >
                    <Link 
                        to="/"
                        className={`text-sm font-bold uppercase tracking-widest px-4 py-2 rounded-full border transition-all ${
                            location.pathname === '/' 
                            ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white' 
                            : 'bg-transparent text-gray-500 border-transparent hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-400'
                        }`}
                    >
                        For You
                    </Link>
                    <div className="w-px h-6 bg-gray-200 dark:bg-gray-800 mx-2 shrink-0"></div>
                    {TOPICS.map(topic => {
                        const isActive = location.pathname.includes(`/tag/${topic}`);
                        return (
                            <Link
                                key={topic}
                                to={`/tag/${topic}`}
                                className={`text-sm font-bold px-4 py-2 rounded-full border transition-all ${
                                    isActive 
                                    ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white' 
                                    : 'bg-white dark:bg-black text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-800 hover:border-black dark:hover:border-white'
                                }`}
                            >
                                {topic}
                            </Link>
                        )
                    })}
                </div>

                {/* Right Fade/Scroll */}
                <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-white dark:from-black to-transparent z-10 pointer-events-none md:hidden"></div>
                
                <button 
                    onClick={() => scroll('right')}
                    className="hidden md:flex items-center justify-center w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ml-2 shrink-0 text-black dark:text-white"
                >
                    <ChevronRight size={20} />
                </button>
            </div>
            <style>{`
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
                .scrollbar-hide {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </div>
    );
};
