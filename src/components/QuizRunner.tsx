import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import type { Quiz, QuizResult } from "@knowledge-system/shared/quiz";
import {
  Clock,
  CheckCircle,
  XCircle,
  Trophy,
  ArrowRight,
} from "lucide-react";
import { useStore } from "../context/StoreContext";

interface QuizRunnerProps {
  quiz: Quiz;
  onComplete: () => void;
  onCancel: () => void;
}

export const QuizRunner: React.FC<QuizRunnerProps> = ({
  quiz,
  onComplete,
  onCancel,
}) => {
  const { submitQuizResult } = useStore();
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(quiz.timeLimitSeconds);
  const [isFinished, setIsFinished] = useState(false);
  const [isActive, setIsActive] = useState(true);

  // Timer Logic
  useEffect(() => {
    if (!isActive || isFinished) return;

    if (timeLeft <= 0) {
      handleFinish();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isActive, isFinished]);

  const currentQuestion = quiz.questions[currentQuestionIdx];
  const timePercent = (timeLeft / quiz.timeLimitSeconds) * 100;

  // If quiz has no questions, show error immediately
  if (!quiz.questions || quiz.questions.length === 0) {
    return (
      <div className="flex flex-col h-full justify-center text-center p-6 bg-white dark:bg-gray-900 text-black dark:text-white">
        <p className="text-gray-500 dark:text-gray-400">No questions available for this quiz.</p>
        <button
          onClick={onCancel}
          className="mt-4 text-sm font-bold uppercase text-gray-500 hover:text-black dark:hover:text-white"
        >
          Close
        </button>
      </div>
    );
  }

  const handleNext = () => {
    // Calculate score for current question
    if (selectedOption === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }

    if (currentQuestionIdx < quiz.questions.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      handleFinish();
    }
  };

  const handleFinish = () => {
    setIsFinished(true);
    setIsActive(false);

    // Calculate final score inclusion (if last question was selected but not submitted via Next)
    // Note: React state update is async, so we use a local var for final calculation if triggered manually
    let finalScore = score;
    if (selectedOption === currentQuestion.correctIndex && !isFinished) {
      finalScore += 1;
    }

    submitQuizResult({
      quizId: quiz.id,
      articleId: quiz.articleId,
      score: finalScore,
      totalQuestions: quiz.questions.length,
      timeTakenSeconds: quiz.timeLimitSeconds - timeLeft,
    } as Omit<QuizResult, "id" | "date" | "userId">);
  };

  // --- RESULTS VIEW ---
  if (isFinished) {
    // Correction: Score state might trail by one if we finished on the last question click.
    // Simplified: Just use the calculated score passed to submit.
    // Re-calculation for display:
    const displayScore =
      score + (selectedOption === currentQuestion.correctIndex ? 1 : 0);
    const displayPercent = Math.round(
      (displayScore / quiz.questions.length) * 100,
    );
    const passed = displayPercent >= 70;

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col h-full justify-center text-center p-6 bg-white dark:bg-gray-900 text-black dark:text-white"
      >
        <div className="mb-8 flex justify-center">
          <div
            className={`p-6 rounded-full border-4 ${passed ? "bg-green-50 dark:bg-green-900/20 border-green-500 text-green-600 dark:text-green-400" : "bg-red-50 dark:bg-red-900/20 border-red-500 text-red-600 dark:text-red-400"}`}
          >
            {passed ? <Trophy size={48} /> : <XCircle size={48} />}
          </div>
        </div>

        <h3 className="font-display font-bold text-4xl mb-2">
          {displayPercent}%
        </h3>
        <p className="text-gray-500 dark:text-gray-400 font-serif mb-8">
          {passed
            ? "Mastery Achieved. Excellent work."
            : "Keep learning. Try again to improve."}
        </p>

        <div className="space-y-3">
          <button
            onClick={() => onComplete()}
            className="w-full bg-black dark:bg-white text-white dark:text-black font-bold py-4 rounded-xl hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors uppercase tracking-widest text-sm"
          >
            Back to Article
          </button>
        </div>
      </motion.div>
    );
  }

  // --- ACTIVE QUIZ VIEW ---
  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 relative transition-colors">
      {/* Progress & Timer Header */}
      <div className="p-6 border-b border-gray-100 dark:border-gray-800">
        <div className="flex justify-between items-center mb-4">
          <span className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
            Question {currentQuestionIdx + 1} of {quiz.questions.length}
          </span>
          <div
            className={`flex items-center gap-2 font-mono font-bold ${timeLeft < 10 ? "text-red-500 animate-pulse" : "text-black dark:text-white"}`}
          >
            <Clock size={16} />
            00:{timeLeft.toString().padStart(2, "0")}
          </div>
        </div>
        {/* Time Bar */}
        <div className="h-1 bg-gray-100 dark:bg-gray-800 w-full rounded-full overflow-hidden">
          <motion.div
            initial={{ width: "100%" }}
            animate={{ width: `${timePercent}%` }}
            transition={{ duration: 1, ease: "linear" }}
            className={`h-full ${timeLeft < 10 ? "bg-red-500" : "bg-black dark:bg-white"}`}
          />
        </div>
      </div>

      {/* Question Area */}
      <div className="flex-1 p-6 flex flex-col overflow-y-auto">
        <h3 className="font-display font-bold text-xl leading-snug mb-8 text-black dark:text-white">
          {currentQuestion.text}
        </h3>

        <div className="space-y-3">
          {currentQuestion.options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedOption(idx)}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all flex justify-between items-center group ${
                selectedOption === idx
                  ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black shadow-lg"
                  : "border-gray-100 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800"
              }`}
            >
              <span className="font-medium text-sm">{option}</span>
              {selectedOption === idx && (
                <CheckCircle
                  size={18}
                  className="text-accent-yellow dark:text-black"
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="p-6 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 flex justify-between items-center">
        <button
          onClick={onCancel}
          className="text-xs font-bold uppercase text-gray-400 hover:text-red-500 transition-colors"
        >
          Quit
        </button>
        <button
          disabled={selectedOption === null}
          onClick={handleNext}
          className="bg-accent-yellow text-black px-6 py-3 rounded-lg font-bold uppercase text-xs tracking-widest hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {currentQuestionIdx === quiz.questions.length - 1 ? "Finish" : "Next"}{" "}
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
};
