
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const TOPICS = [
    'Design', 'Engineering', 'Psychology', 'Business', 'Cryptography', 
    'Systems', 'React', 'AI', 'Future', 'Productivity', 'UX', 'Accessibility'
];

interface OnboardingFlowProps {
    isOpen: boolean;
    onClose: () => void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ isOpen, onClose }) => {
    const { login } = useStore();
    const [step, setStep] = useState(1);
    const [name, setName] = useState('');
    const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

    const toggleInterest = (topic: string) => {
        if (selectedInterests.includes(topic)) {
            setSelectedInterests(prev => prev.filter(t => t !== topic));
        } else {
            if (selectedInterests.length < 5) {
                setSelectedInterests(prev => [...prev, topic]);
            }
        }
    };

    const handleComplete = () => {
        if (name && selectedInterests.length > 0) {
            login(name, selectedInterests);
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-white dark:bg-black z-[100] flex flex-col items-center justify-center p-6">
            <div className="w-full max-w-lg">
                <div className="mb-12 flex justify-center">
                    <div className="flex gap-2">
                        {[1, 2].map(s => (
                            <div key={s} className={`h-1 w-12 rounded-full transition-colors ${step >= s ? 'bg-black dark:bg-white' : 'bg-gray-200 dark:bg-gray-800'}`}></div>
                        ))}
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    {step === 1 && (
                        <motion.div
                            key="step1"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="text-center"
                        >
                            <h2 className="text-4xl md:text-5xl font-display font-bold mb-4 dark:text-white">Who is joining?</h2>
                            <p className="text-gray-500 dark:text-gray-400 mb-8 text-lg">Create your persona to start contributing.</p>
                            
                            <div className="relative max-w-sm mx-auto mb-8">
                                <input 
                                    autoFocus
                                    type="text" 
                                    placeholder="Your Name"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    className="w-full text-center text-3xl font-bold border-b-2 border-gray-200 dark:border-gray-800 focus:border-black dark:focus:border-white outline-none py-2 bg-transparent dark:text-white placeholder-gray-300"
                                />
                            </div>

                            <button 
                                disabled={!name.trim()}
                                onClick={() => setStep(2)}
                                className="bg-black dark:bg-white text-white dark:text-black font-bold px-12 py-4 rounded-full text-lg hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 mx-auto"
                            >
                                Continue <ArrowRight size={20} />
                            </button>
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="text-center"
                        >
                            <h2 className="text-4xl md:text-5xl font-display font-bold mb-4 dark:text-white">Curate your feed.</h2>
                            <p className="text-gray-500 dark:text-gray-400 mb-8 text-lg">Select up to 5 topics that interest you.</p>
                            
                            <div className="flex flex-wrap justify-center gap-3 mb-12">
                                {TOPICS.map(topic => {
                                    const isSelected = selectedInterests.includes(topic);
                                    return (
                                        <button
                                            key={topic}
                                            onClick={() => toggleInterest(topic)}
                                            className={`px-6 py-3 rounded-full border-2 text-sm font-bold transition-all ${
                                                isSelected 
                                                ? 'bg-accent-yellow border-black text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.5)] transform -translate-y-1' 
                                                : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-black dark:hover:border-white'
                                            }`}
                                        >
                                            {topic} {isSelected && <Check size={14} className="inline ml-1" />}
                                        </button>
                                    )
                                })}
                            </div>

                            <button 
                                disabled={selectedInterests.length === 0}
                                onClick={handleComplete}
                                className="bg-black dark:bg-white text-white dark:text-black font-bold px-12 py-4 rounded-full text-lg hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 mx-auto"
                            >
                                <Sparkles size={20} /> Build My Feed
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};
