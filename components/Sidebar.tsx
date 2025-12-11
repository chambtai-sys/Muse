import React, { useState, useEffect, useRef } from 'react';
import { Icons, MODEL_FAST } from '../constants';
import { ChatMessage, Suggestion } from '../types';
import { chatWithDocument } from '../services/geminiService';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  documentContent: string;
  suggestions: Suggestion[];
  onApplySuggestion: (s: Suggestion) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, 
  onClose, 
  documentContent, 
  suggestions,
  onApplySuggestion 
}) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'review'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const newUserMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, newUserMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const stream = await chatWithDocument(history, documentContent, newUserMsg.content);
      
      let fullResponse = "";
      const botMsgId = (Date.now() + 1).toString();
      
      // Add placeholder bot message
      setMessages(prev => [...prev, {
        id: botMsgId,
        role: 'model',
        content: '',
        timestamp: Date.now()
      }]);

      for await (const chunk of stream) {
        fullResponse += chunk.text;
        setMessages(prev => prev.map(m => 
          m.id === botMsgId ? { ...m, content: fullResponse } : m
        ));
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        content: "Sorry, I encountered an error. Please try again.",
        timestamp: Date.now()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const sidebarClasses = `fixed inset-y-0 right-0 z-40 w-80 bg-white border-l border-gray-200 shadow-xl transform transition-transform duration-300 ease-in-out ${
    isOpen ? 'translate-x-0' : 'translate-x-full'
  }`;

  return (
    <div className={sidebarClasses}>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800 flex items-center gap-2">
            <Icons.Sparkles className="w-4 h-4 text-violet-500" />
            Muse Partner
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full text-gray-500">
            <Icons.Close className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex p-2 gap-2 bg-gray-50">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'chat' ? 'bg-white shadow text-violet-700' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Chat
          </button>
          <button
            onClick={() => setActiveTab('review')}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'review' ? 'bg-white shadow text-violet-700' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Review {suggestions.length > 0 && `(${suggestions.length})`}
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50/50">
          {activeTab === 'chat' ? (
            <div className="flex flex-col gap-4">
              {messages.length === 0 && (
                <div className="text-center text-gray-400 text-sm mt-10">
                  <Icons.Chat className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>Ask me anything about your document.</p>
                  <p className="text-xs mt-2">I can help brainstorm, summarize, or critique.</p>
                </div>
              )}
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[90%] px-3 py-2 rounded-2xl text-sm ${
                      msg.role === 'user'
                        ? 'bg-violet-600 text-white rounded-br-sm'
                        : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm shadow-sm'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex items-start">
                  <div className="bg-white border border-gray-200 px-3 py-2 rounded-2xl rounded-bl-sm shadow-sm">
                    <Icons.Loading className="w-4 h-4 animate-spin text-violet-500" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          ) : (
            <div className="space-y-4">
               {suggestions.length === 0 ? (
                <div className="text-center text-gray-400 text-sm mt-10">
                   <Icons.Check className="w-8 h-8 mx-auto mb-2 opacity-50" />
                   <p>No suggestions yet.</p>
                   <p className="text-xs mt-2">Click "Run Review" in the header to analyze your text.</p>
                </div>
               ) : (
                 suggestions.map((suggestion, idx) => (
                   <div key={idx} className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm hover:border-violet-300 transition-colors group">
                      <div className="flex items-start justify-between mb-1">
                        <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                          suggestion.type === 'grammar' ? 'bg-red-100 text-red-700' :
                          suggestion.type === 'clarity' ? 'bg-amber-100 text-amber-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {suggestion.type}
                        </span>
                      </div>
                      <div className="text-xs text-gray-400 mb-1 line-through truncate">
                        "{suggestion.originalText}"
                      </div>
                      <div className="text-sm font-medium text-gray-800 mb-2">
                        "{suggestion.suggestedText}"
                      </div>
                      <p className="text-xs text-gray-500 mb-3 leading-relaxed">
                        {suggestion.explanation}
                      </p>
                      <button 
                        onClick={() => onApplySuggestion(suggestion)}
                        className="w-full py-1.5 text-xs font-medium text-violet-700 bg-violet-50 rounded hover:bg-violet-100 transition-colors flex items-center justify-center gap-2"
                      >
                        <Icons.Magic className="w-3 h-3" />
                        Apply Change
                      </button>
                   </div>
                 ))
               )}
            </div>
          )}
        </div>

        {/* Input Area (only for chat) */}
        {activeTab === 'chat' && (
          <div className="p-4 bg-white border-t border-gray-200">
            <div className="relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Message Muse..."
                className="w-full pl-4 pr-10 py-2 bg-gray-100 border-none rounded-full text-sm focus:ring-2 focus:ring-violet-500 outline-none"
              />
              <button
                onClick={handleSendMessage}
                disabled={!input.trim() || isTyping}
                className="absolute right-1 top-1 p-1.5 bg-violet-600 text-white rounded-full hover:bg-violet-700 disabled:opacity-50 disabled:hover:bg-violet-600 transition-colors"
              >
                <Icons.ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
