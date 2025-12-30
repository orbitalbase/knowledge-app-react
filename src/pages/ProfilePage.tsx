
import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ArticleCard } from '../components/ArticleCard';
import { Link } from 'react-router-dom';
import { MessageSquare, Link as LinkIcon, Bookmark, Calendar, Trophy, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { useListArticles } from '../hooks/useApi';

export const ProfilePage: React.FC = () => {
  const { user, getUserData } = useStore();
  const [activeTab, setActiveTab] = useState<'saved' | 'contributions' | 'quizzes'>('saved');

  // Fetch articles from API
  const { data: articlesData } = useListArticles({});

  const articles = articlesData?.articles ?? [];

  if (!user) {
    return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
            <h2 className="text-3xl font-display font-bold mb-4">Profile</h2>
            <p className="text-gray-500">Please log in to view your profile.</p>
        </div>
    );
  }

  const userData = getUserData(user.id);
  const savedArticles = articles.filter(a => userData.bookmarks.some(b => b.articleId === a.id));

  return (
    <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
    >
      {/* Profile Header */}
      <div className="flex items-center gap-6 mb-12 pb-12 border-b border-gray-200">
        <img src={user.avatar} alt={user.name} className="w-24 h-24 rounded-full border-4 border-white shadow-lg" />
        <div>
            <h1 className="text-4xl font-display font-bold mb-2">{user.name}</h1>
            <div className="flex gap-4 text-sm text-gray-500 font-medium flex-wrap">
                <div className="flex items-center gap-1"><Bookmark size={16} /> {userData.bookmarks.length} Saved</div>
                <div className="flex items-center gap-1"><MessageSquare size={16} /> {userData.comments.length} Comments</div>
                <div className="flex items-center gap-1"><LinkIcon size={16} /> {userData.citations.length} Citations</div>
                <div className="flex items-center gap-1"><Trophy size={16} /> {userData.quizResults.length} Challenges</div>
            </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-8 border-b border-gray-200 mb-8 overflow-x-auto">
        <button 
            onClick={() => setActiveTab('saved')}
            className={`pb-4 text-lg font-bold font-display transition-colors relative whitespace-nowrap ${activeTab === 'saved' ? 'text-black' : 'text-gray-400 hover:text-gray-600'}`}
        >
            Saved Articles
            {activeTab === 'saved' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 w-full h-0.5 bg-black" />}
        </button>
        <button 
            onClick={() => setActiveTab('contributions')}
            className={`pb-4 text-lg font-bold font-display transition-colors relative whitespace-nowrap ${activeTab === 'contributions' ? 'text-black' : 'text-gray-400 hover:text-gray-600'}`}
        >
            My Contributions
            {activeTab === 'contributions' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 w-full h-0.5 bg-black" />}
        </button>
        <button 
            onClick={() => setActiveTab('quizzes')}
            className={`pb-4 text-lg font-bold font-display transition-colors relative whitespace-nowrap ${activeTab === 'quizzes' ? 'text-black' : 'text-gray-400 hover:text-gray-600'}`}
        >
            Challenge History
            {activeTab === 'quizzes' && <motion.div layoutId="tab" className="absolute bottom-0 left-0 w-full h-0.5 bg-black" />}
        </button>
      </div>

      {/* Tab Content */}
      <div className="min-h-[400px]">
        {activeTab === 'saved' && (
            <div className="grid md:grid-cols-2 gap-8">
                {savedArticles.length > 0 ? (
                    savedArticles.map(article => (
                        <ArticleCard key={article.id} article={article} variant="standard" />
                    ))
                ) : (
                    <div className="col-span-2 text-center py-20 text-gray-400">
                        <Bookmark size={48} className="mx-auto mb-4 opacity-20" />
                        <p>No saved articles yet.</p>
                    </div>
                )}
            </div>
        )}

        {activeTab === 'contributions' && (
            <div className="space-y-8">
                {/* Comments Section */}
                <section>
                    <h3 className="text-xl font-bold font-display mb-6 flex items-center gap-2"><MessageSquare size={20} /> Comments</h3>
                    {userData.comments.length > 0 ? (
                        <div className="grid gap-4">
                            {userData.comments.map(comment => {
                                const article = articles.find(a => a.id === comment.articleId);
                                return (
                                    <div key={comment.id} className="bg-white p-6 rounded-xl border border-gray-100 hover:border-black/20 transition-all">
                                        <Link to={`/article/${comment.articleId}`} className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 block hover:text-black">
                                            {article?.title || 'Unknown Article'}
                                        </Link>
                                        {comment.selectedText && (
                                            <div className="mb-3 text-sm text-gray-500 border-l-2 border-blue-200 pl-3 italic">
                                                &ldquo;{comment.selectedText}&rdquo;
                                            </div>
                                        )}
                                        <p className="text-gray-800">{comment.content}</p>
                                        <div className="mt-4 flex items-center gap-2 text-xs text-gray-400">
                                            <Calendar size={12} />
                                            {new Date(Number(comment.createdAt)).toLocaleDateString()}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="text-gray-500 italic">No comments made yet.</p>
                    )}
                </section>

                {/* Citations Section */}
                <section>
                    <h3 className="text-xl font-bold font-display mb-6 mt-12 flex items-center gap-2"><LinkIcon size={20} /> Linked Knowledge</h3>
                     {userData.citations.length > 0 ? (
                        <div className="grid gap-4">
                            {userData.citations.map(citation => {
                                const article = articles.find(a => a.id === citation.articleId);
                                return (
                                    <div key={citation.id} className="bg-white p-6 rounded-xl border border-gray-100 hover:border-accent-yellow transition-all">
                                         <Link to={`/article/${citation.articleId}`} className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 block hover:text-black">
                                            {article?.title || 'Unknown Article'}
                                        </Link>
                                        <div className="mb-3 text-sm text-gray-500 border-l-2 border-accent-yellow pl-3 italic bg-yellow-50/50 py-2">
                                            &ldquo;{citation.selectedText}&rdquo;
                                        </div>
                                        <div className="flex items-center gap-2 font-bold mb-1">
                                            <span className="capitalize text-xs bg-gray-100 px-2 py-0.5 rounded">{citation.type}</span>
                                            {citation.title}
                                        </div>
                                        <a href={citation.url} className="text-sm text-blue-600 hover:underline truncate block">{citation.url}</a>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="text-gray-500 italic">No citations added yet.</p>
                    )}
                </section>
            </div>
        )}

        {activeTab === 'quizzes' && (
            <div className="space-y-6">
                 {userData.quizResults.length === 0 ? (
                      <div className="text-center text-gray-400 py-10">
                        <Trophy size={48} className="mx-auto mb-4 opacity-20" />
                        <p>No challenges completed yet.</p>
                    </div>
                 ) : (
                     <div className="grid md:grid-cols-2 gap-4">
                         {userData.quizResults.map(result => {
                             const article = articles.find(a => a.id === result.articleId);
                             const percentage = Math.round((result.score / result.totalQuestions) * 100);
                             const passed = percentage >= 70;

                             return (
                                 <div key={result.id} className="bg-white p-6 rounded-xl border border-gray-100 hover:shadow-md transition-all">
                                     <div className="flex justify-between items-start mb-4">
                                         <div>
                                             <Link to={`/article/${result.articleId}`} className="text-xs font-bold uppercase text-gray-400 hover:text-black hover:underline mb-1 block">
                                                 {article?.title || 'Unknown Article'}
                                             </Link>
                                             <h4 className="font-bold text-lg">Challenge</h4>
                                         </div>
                                         <span className={`text-xl font-display font-bold ${passed ? 'text-green-600' : 'text-red-500'}`}>
                                             {percentage}%
                                         </span>
                                     </div>
                                     <div className="flex gap-4 text-xs text-gray-500 border-t border-gray-100 pt-4">
                                         <div className="flex items-center gap-1">
                                             <Calendar size={12} /> {new Date(Number(result.date)).toLocaleDateString()}
                                         </div>
                                         <div className="flex items-center gap-1">
                                             <Clock size={12} /> {result.timeTakenSeconds}s
                                         </div>
                                     </div>
                                 </div>
                             );
                         })}
                     </div>
                 )}
            </div>
        )}
      </div>
    </motion.div>
  );
};
