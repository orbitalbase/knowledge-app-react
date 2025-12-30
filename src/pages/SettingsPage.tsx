
import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Settings, Save } from 'lucide-react';
import { Link } from 'react-router-dom';

const TOPICS = [
    'Design', 'Engineering', 'Psychology', 'Business', 'Cryptography', 
    'Systems', 'React', 'AI', 'Future', 'Productivity', 'UX', 'Accessibility'
];

export const SettingsPage: React.FC = () => {
    const { user, updateInterests } = useStore();
    const [selectedInterests, setSelectedInterests] = useState<string[]>(user?.interests || []);
    const [hasChanges, setHasChanges] = useState(false);
    const [showSaved, setShowSaved] = useState(false);

    if (!user) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
                <h2 className="text-3xl font-display font-bold mb-4 dark:text-white">Settings</h2>
                <p className="text-gray-500 dark:text-gray-400 mb-6">Please log in to manage your preferences.</p>
                <Link to="/" className="bg-black dark:bg-white text-white dark:text-black px-6 py-2 rounded-full font-bold">Go Home</Link>
            </div>
        );
    }

    const toggleInterest = (topic: string) => {
        setHasChanges(true);
        if (selectedInterests.includes(topic)) {
            setSelectedInterests(prev => prev.filter(t => t !== topic));
        } else {
            if (selectedInterests.length < 8) { // Increased limit for settings page
                setSelectedInterests(prev => [...prev, topic]);
            }
        }
    };

    const handleSave = () => {
        updateInterests(selectedInterests);
        setHasChanges(false);
        setShowSaved(true);
        setTimeout(() => setShowSaved(false), 3000);
    };

    return (
        <div className="max-w-3xl mx-auto py-12 px-6">
            <div className="flex items-center gap-4 mb-12 pb-8 border-b border-black dark:border-white">
                <div className="bg-black dark:bg-white text-white dark:text-black p-3 rounded-lg">
                    <Settings size={32} />
                </div>
                <div>
                    <h1 className="text-4xl md:text-5xl font-display font-bold dark:text-white">Settings</h1>
                    <p className="text-gray-500 dark:text-gray-400 font-serif">Manage your persona and algorithm.</p>
                </div>
            </div>

            <div className="space-y-16 pb-32">
                
                {/* Section 1: Content Preferences */}
                <section>
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold font-display mb-2 dark:text-white">Content Algorithm</h2>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                            We use these tags to curate your &ldquo;For You&rdquo; section. Deselecting a topic will remove it from your personalized recommendations.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3 mb-8">
                        {TOPICS.map(topic => {
                            const isSelected = selectedInterests.includes(topic);
                            return (
                                <button
                                    key={topic}
                                    onClick={() => toggleInterest(topic)}
                                    className={`px-6 py-3 rounded-full border-2 text-sm font-bold transition-all flex items-center gap-2 ${
                                        isSelected 
                                        ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white shadow-lg' 
                                        : 'bg-white dark:bg-black border-gray-200 dark:border-gray-800 text-gray-500 dark:text-gray-400 hover:border-black dark:hover:border-white'
                                    }`}
                                >
                                    {topic} 
                                    {isSelected && <Check size={14} />}
                                </button>
                            )
                        })}
                    </div>
                </section>

                {/* Section 2: Account (Read Only for now) */}
                <section className="opacity-60 pointer-events-none grayscale">
                     <div className="mb-6">
                        <h2 className="text-2xl font-bold font-display mb-2 dark:text-white">Account Data</h2>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                            Manage your public profile and privacy. (Coming Soon)
                        </p>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="p-4 border border-gray-200 dark:border-gray-800 rounded-lg">
                            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Display Name</label>
                            <div className="font-bold text-lg dark:text-white">{user.name}</div>
                        </div>
                        <div className="p-4 border border-gray-200 dark:border-gray-800 rounded-lg">
                            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">User ID</label>
                            <div className="font-mono text-sm dark:text-white">{user.id}</div>
                        </div>
                    </div>
                </section>

                {/* Footer Action Bar */}
                <div className="fixed bottom-0 left-0 right-0 p-6 bg-white/90 dark:bg-black/90 backdrop-blur-md border-t border-gray-200 dark:border-gray-800 flex justify-end items-center gap-4 z-40">
                    <AnimatePresence>
                        {showSaved && (
                             <motion.div 
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0 }}
                                className="flex items-center gap-2 text-green-600 dark:text-green-400 font-bold text-sm"
                             >
                                <Check size={16} /> Preferences Saved
                             </motion.div>
                        )}
                    </AnimatePresence>
                    
                    <button 
                        disabled={!hasChanges}
                        onClick={handleSave}
                        className="bg-accent-yellow text-black font-bold px-8 py-3 rounded-full hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-xl"
                    >
                        <Save size={18} /> Save Changes
                    </button>
                </div>

            </div>
        </div>
    );
};
