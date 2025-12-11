import React, { useState, useEffect } from 'react';
import Editor from './components/Editor';
import Sidebar from './components/Sidebar';
import GenerateModal from './components/GenerateModal';
import { Icons, INITIAL_CONTENT } from './constants';
import { Suggestion } from './types';
import { reviewDocument } from './services/geminiService';

const App: React.FC = () => {
  const [content, setContent] = useState(INITIAL_CONTENT);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);

  // Check window size for initial sidebar state
  useEffect(() => {
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  }, []);

  const handleApplySuggestion = (suggestion: Suggestion) => {
    // This is a naive replace. 
    // In a real app, we'd use diff-match-patch or track indices robustly.
    // Here we will try to find the original text and replace the first occurrence.
    const index = content.indexOf(suggestion.originalText);
    if (index !== -1) {
      const before = content.substring(0, index);
      const after = content.substring(index + suggestion.originalText.length);
      setContent(before + suggestion.suggestedText + after);
      
      // Remove suggestion
      setSuggestions(prev => prev.filter(s => s !== suggestion));
    } else {
      alert("Could not find the original text. It might have been edited already.");
    }
  };

  const runReview = async () => {
    setIsReviewing(true);
    setIsSidebarOpen(true); // Open sidebar to show results
    try {
      const newSuggestions = await reviewDocument(content);
      setSuggestions(newSuggestions);
    } catch (e) {
      console.error("Review failed", e);
    } finally {
      setIsReviewing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f9fafb] text-gray-900 font-sans">
      <main className={`transition-all duration-300 ${isSidebarOpen ? 'mr-0 md:mr-80' : 'mr-0'}`}>
        <Editor 
          content={content} 
          setContent={setContent}
          onRunReview={runReview}
          isSidebarOpen={isSidebarOpen}
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        />
      </main>

      {/* Wrap sidebar in no-print */}
      <div className="no-print">
        <Sidebar 
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          documentContent={content}
          suggestions={suggestions}
          onApplySuggestion={handleApplySuggestion}
        />
      </div>

      {/* Floating Action Button for New Draft (Mobile/Desktop) - no-print */}
      <button
        onClick={() => setShowGenerateModal(true)}
        className="no-print fixed bottom-6 left-6 z-40 w-12 h-12 bg-gray-900 text-white rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center hover:bg-violet-600"
        title="New Draft / Generate"
      >
        <Icons.Pen className="w-5 h-5" />
      </button>

      {showGenerateModal && (
        <div className="no-print">
          <GenerateModal 
            onClose={() => setShowGenerateModal(false)}
            onInsert={(text) => {
              // Append or Replace? Let's just set it for now or append if content exists
              if (content.trim().length < 50) {
                setContent(text);
              } else {
                setContent(content + "\n\n" + text);
              }
            }}
          />
        </div>
      )}

      {isReviewing && (
        <div className="no-print fixed top-4 right-4 z-50 bg-white px-4 py-2 rounded-full shadow-lg border border-violet-100 flex items-center gap-2 animate-pulse">
           <Icons.Loading className="w-4 h-4 animate-spin text-violet-600" />
           <span className="text-sm font-medium text-violet-800">Muse is reviewing...</span>
        </div>
      )}
    </div>
  );
};

export default App;