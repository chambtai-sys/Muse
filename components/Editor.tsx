import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Icons, INITIAL_CONTENT } from '../constants';
import { SelectionState, Suggestion } from '../types';
import FloatingMenu from './FloatingMenu';
import { editSelection } from '../services/geminiService';

interface EditorProps {
  content: string;
  setContent: (content: string) => void;
  onRunReview: () => void;
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

const Editor: React.FC<EditorProps> = ({ 
  content, 
  setContent, 
  onRunReview,
  isSidebarOpen,
  toggleSidebar
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [selectionState, setSelectionState] = useState<SelectionState>({
    text: '',
    start: 0,
    end: 0,
    top: 0,
    left: 0,
    isVisible: false
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [content]);

  // Click outside to close export menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setIsExportMenuOpen(false);
      }
    };
    if (isExportMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isExportMenuOpen]);

  const handleSelect = useCallback(() => {
    // Small delay to ensure selection is complete
    setTimeout(() => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;

      if (start !== end) {
        // Selection handling logic would go here if needed specifically for keyboard selection
      } else {
        setSelectionState(prev => ({ ...prev, isVisible: false }));
      }
    }, 10);
  }, [content]);

  const handleMouseUp = (e: React.MouseEvent) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    if (start !== end) {
      const selectedText = content.substring(start, end);
      if (selectedText.trim().length > 0) {
        setSelectionState({
          text: selectedText,
          start,
          end,
          top: e.clientY,
          left: e.clientX,
          isVisible: true
        });
      }
    } else {
      setSelectionState(prev => ({ ...prev, isVisible: false }));
    }
  };

  const handleAiEdit = async (instruction: string) => {
    if (!selectionState.isVisible) return;

    setIsProcessing(true);
    
    try {
      const newText = await editSelection(selectionState.text, instruction, content);
      
      // Replace text
      const before = content.substring(0, selectionState.start);
      const after = content.substring(selectionState.end);
      const updatedContent = before + newText + after;
      
      setContent(updatedContent);
      setSelectionState(prev => ({ ...prev, isVisible: false }));
    } catch (error) {
      alert("Failed to edit text. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadFile = (text: string, filename: string, type: string) => {
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto px-4 py-8 md:py-12 min-h-screen flex flex-col">
      {/* Hidden Print Content */}
      <div className="print-only whitespace-pre-wrap">{content}</div>

      {/* Toolbar */}
      <div className="no-print sticky top-4 z-30 mb-8 flex justify-between items-center bg-white/80 backdrop-blur-md p-2 rounded-xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
         <div className="flex items-center gap-3 select-none">
            <div className="w-9 h-9 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center text-white font-serif font-bold text-xl shadow-lg shadow-violet-200">
              M
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-800 hidden sm:inline text-lg tracking-tight">Muse</span>
              <span className="hidden sm:flex items-center px-2 py-0.5 rounded-full bg-violet-50 border border-violet-100 text-[10px] font-bold text-violet-600 uppercase tracking-wider">
                Beta
              </span>
            </div>
         </div>

         <div className="flex items-center gap-2">
            <button 
              onClick={onRunReview}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
              title="Get AI feedback on the whole document"
            >
              <Icons.Zap className="w-4 h-4" />
              <span className="hidden sm:inline">Run Review</span>
            </button>
            
            <div className="relative" ref={exportMenuRef}>
              <button 
                onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${isExportMenuOpen ? 'bg-violet-50 text-violet-600' : 'text-gray-600 hover:text-violet-600 hover:bg-violet-50'}`}
                title="Export Document"
              >
                <Icons.Download className="w-4 h-4" />
                <span className="hidden sm:inline">Export</span>
              </button>

              {isExportMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 flex flex-col animate-fade-in">
                   <button 
                    onClick={() => { downloadFile(content, 'muse-draft.md', 'text/markdown'); setIsExportMenuOpen(false); }} 
                    className="px-4 py-3 text-left text-sm hover:bg-gray-50 text-gray-700 flex items-center gap-3 transition-colors"
                   >
                      <Icons.File className="w-4 h-4 text-gray-400" /> 
                      <span>Markdown (.md)</span>
                   </button>
                   <button 
                    onClick={() => { downloadFile(content, 'muse-draft.txt', 'text/plain'); setIsExportMenuOpen(false); }} 
                    className="px-4 py-3 text-left text-sm hover:bg-gray-50 text-gray-700 flex items-center gap-3 transition-colors"
                   >
                      <Icons.File className="w-4 h-4 text-gray-400" /> 
                      <span>Text (.txt)</span>
                   </button>
                   <div className="h-px bg-gray-100 my-1"></div>
                   <button 
                    onClick={() => { window.print(); setIsExportMenuOpen(false); }} 
                    className="px-4 py-3 text-left text-sm hover:bg-gray-50 text-gray-700 flex items-center gap-3 transition-colors"
                   >
                      <Icons.Print className="w-4 h-4 text-gray-400" /> 
                      <span>PDF (Print)</span>
                   </button>
                </div>
              )}
            </div>

            <div className="h-4 w-px bg-gray-200 mx-1"></div>
            <button 
              onClick={toggleSidebar}
              className={`p-2 rounded-lg transition-colors ${isSidebarOpen ? 'bg-violet-100 text-violet-700' : 'hover:bg-gray-100 text-gray-500'}`}
              title="Chat with Muse"
            >
              <Icons.Chat className="w-5 h-5" />
            </button>
         </div>
      </div>

      {/* Editor Area */}
      <div className="relative flex-1 no-print">
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onSelect={handleSelect} // Tracks selection changes via keyboard too
          onMouseUp={handleMouseUp} // Tracks mouse selection end coordinates
          className="w-full h-full min-h-[60vh] resize-none outline-none border-none bg-transparent text-lg md:text-xl leading-relaxed text-gray-800 font-serif placeholder-gray-300 selection:bg-violet-100 selection:text-violet-900 p-4 md:p-8"
          placeholder="Start writing... Select text to invoke Muse."
          spellCheck={false}
        />
        
        {/* Floating Menu for AI Actions */}
        <FloatingMenu 
          selectionState={selectionState}
          onClose={() => setSelectionState(prev => ({ ...prev, isVisible: false }))}
          onSubmit={handleAiEdit}
        />

        {/* Loading Overlay for Inline Edits */}
        {isProcessing && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-40 flex items-center justify-center rounded-xl">
             <div className="bg-white p-4 rounded-xl shadow-xl flex flex-col items-center gap-3 border border-violet-100 animate-slide-up">
                <Icons.Loading className="w-8 h-8 text-violet-600 animate-spin" />
                <p className="text-sm font-medium text-gray-600">Muse is rewriting...</p>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Editor;