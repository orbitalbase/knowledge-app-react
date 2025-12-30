import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  MessageSquare,
  Link as LinkIcon,
  Youtube,
  FileText,
  Globe,
  X,
  Check,
  Book,
} from "lucide-react";
import { CitationType } from "@knowledge-system/shared/interaction";
import { useStore } from "../context/StoreContext";

interface SelectionMenuProps {
  position: { x: number; y: number } | null;
  selectedText: string;
  onClear: () => void;
  onOpenModal: (type: "comment" | "citation" | "define") => void;
}

export const SelectionMenu: React.FC<SelectionMenuProps> = ({
  position,
  onOpenModal,
}) => {
  if (!position) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 10 }}
      className="absolute z-50 bg-bold-black dark:bg-white text-white dark:text-black rounded-lg shadow-xl flex items-center p-1 gap-1 -translate-x-1/2 -translate-y-full mb-2"
      style={{ left: position.x, top: position.y }}
      onMouseDown={(e) => e.preventDefault()}
    >
      <button
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => onOpenModal("define")}
        className="flex items-center gap-2 px-3 py-2 hover:bg-white/20 dark:hover:bg-black/10 rounded-md transition-colors text-sm font-bold whitespace-nowrap"
      >
        <Book size={16} /> Define
      </button>
      <div className="w-px h-4 bg-white/20 dark:bg-black/10"></div>
      <button
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => onOpenModal("comment")}
        className="flex items-center gap-2 px-3 py-2 hover:bg-white/20 dark:hover:bg-black/10 rounded-md transition-colors text-sm font-bold whitespace-nowrap"
      >
        <MessageSquare size={16} /> Comment
      </button>
      <div className="w-px h-4 bg-white/20 dark:bg-black/10"></div>
      <button
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => onOpenModal("citation")}
        className="flex items-center gap-2 px-3 py-2 hover:bg-white/20 dark:hover:bg-black/10 rounded-md transition-colors text-sm font-bold whitespace-nowrap"
      >
        <LinkIcon size={16} /> Link
      </button>

      <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-bold-black dark:border-t-white"></div>
    </motion.div>
  );
};

interface InteractionModalProps {
  isOpen: boolean;
  mode: "comment" | "citation" | "define";
  selectedText?: string;
  articleId: string;
  onClose: () => void;
}

// Mock Dictionary for the "Define" feature
const MOCK_DEFINITIONS: Record<string, string> = {
  Minimalism:
    "A design philosophy emphasizing the removal of unnecessary elements to focus on function.",
  "Cognitive Load":
    "The total amount of mental effort being used in the working memory.",
  Idempotency:
    "A property of certain operations in mathematics and computer science whereby they can be applied multiple times without changing the result beyond the initial application.",
  "Visual Hierarchy":
    "The arrangement or presentation of elements in a way that implies importance.",
  Closure:
    "A function bundled together with references to its surrounding state (the lexical environment).",
};

export const InteractionModal: React.FC<InteractionModalProps> = ({
  isOpen,
  mode,
  selectedText,
  articleId,
  onClose,
}) => {
  const { addComment, addCitation, user } = useStore();
  const [citationType, setCitationType] = useState<CitationType>(CitationType.WEB);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [comment, setComment] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "comment") {
      addComment(articleId, comment, selectedText);
    } else if (mode === "citation" && selectedText) {
      addCitation(articleId, selectedText, url, title, citationType);
    }
    onClose();
    setTitle("");
    setUrl("");
    setComment("");
  };

  if (!isOpen) return null;

  // --- DEFINE MODE ---
  if (mode === "define") {
    const definition = selectedText
      ? MOCK_DEFINITIONS[
          Object.keys(MOCK_DEFINITIONS).find((k) =>
            selectedText.toLowerCase().includes(k.toLowerCase()),
          ) || ""
        ] ||
        "Definition not found in local dictionary. In a production app, this would query a dictionary API."
      : "";

    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-gray-900 rounded-xl w-full max-w-sm shadow-2xl overflow-hidden border border-black/10 dark:border-white/10"
        >
          <div className="p-8">
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-serif font-bold text-2xl dark:text-white">
                &ldquo;{selectedText}&rdquo;
              </h3>
              <button onClick={onClose}>
                <X
                  size={20}
                  className="text-gray-400 hover:text-black dark:hover:text-white"
                />
              </button>
            </div>

            <div className="mb-6">
              <p className="font-sans text-gray-700 dark:text-gray-300 leading-relaxed">
                &ldquo;{definition}&rdquo;
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() =>
                  window.open(
                    `https://google.com/search?q=define+${selectedText}`,
                    "_blank",
                  )
                }
                className="flex-1 py-2 text-xs font-bold uppercase tracking-widest border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg dark:text-white transition-colors"
              >
                Google Search
              </button>
              <button
                onClick={onClose}
                className="flex-1 py-2 text-xs font-bold uppercase tracking-widest bg-black dark:bg-white text-white dark:text-black rounded-lg hover:opacity-80 transition-opacity"
              >
                Got it
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // --- STANDARD MODES ---
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-900 rounded-xl w-full max-w-md shadow-2xl overflow-hidden border border-transparent dark:border-gray-800"
      >
        <div className="bg-gray-50 dark:bg-gray-800 px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
          <h3 className="font-display font-bold text-lg text-black dark:text-white">
            {mode === "citation" ? "Link Related Knowledge" : "Add Discussion"}
          </h3>
          <button onClick={onClose}>
            <X
              size={20}
              className="text-gray-400 hover:text-black dark:hover:text-white"
            />
          </button>
        </div>

        <div className="p-6">
          {selectedText && (
            <div className="mb-6 bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg border border-yellow-100 dark:border-yellow-900/50 text-sm text-gray-600 dark:text-yellow-100 italic border-l-4 border-l-yellow-400 line-clamp-3">
              &ldquo;{selectedText}&rdquo;
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "citation" && (
              <>
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {([CitationType.WEB, CitationType.YOUTUBE, CitationType.SUBSTACK]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setCitationType(t)}
                      className={`flex flex-col items-center justify-center gap-2 py-3 rounded-lg border-2 transition-all ${citationType === t ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black" : "border-gray-100 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-500 text-gray-500 dark:text-gray-400"}`}
                    >
                      {t === CitationType.WEB && <Globe size={20} />}
                      {t === CitationType.YOUTUBE && <Youtube size={20} />}
                      {t === CitationType.SUBSTACK && <FileText size={20} />}
                      <span className="text-xs font-bold uppercase">{t === CitationType.WEB ? "web" : t === CitationType.YOUTUBE ? "youtube" : "substack"}</span>
                    </button>
                  ))}
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 dark:text-gray-400 mb-1">
                    Content Title
                  </label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 bg-white text-black dark:bg-gray-800 dark:text-white rounded-md focus:border-black dark:focus:border-white outline-none"
                    placeholder="e.g. Casey Neistat on Vlogging"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 dark:text-gray-400 mb-1">
                    URL
                  </label>
                  <input
                    required
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 bg-white text-black dark:bg-gray-800 dark:text-white rounded-md focus:border-black dark:focus:border-white outline-none"
                    placeholder="https://..."
                  />
                </div>
              </>
            )}

            {mode === "comment" && (
              <div>
                <textarea
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 bg-white text-black dark:bg-gray-800 dark:text-white rounded-md focus:border-black dark:focus:border-white outline-none min-h-[120px]"
                  placeholder="Your thoughts..."
                />
              </div>
            )}

            {!user && (
              <div className="text-red-500 text-xs text-center py-2 bg-red-50 dark:bg-red-900/20 rounded">
                You must be logged in to save.
              </div>
            )}

            <button
              disabled={!user}
              type="submit"
              className="w-full bg-black dark:bg-white text-white dark:text-black font-bold py-3 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Check size={18} /> Publish
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};
