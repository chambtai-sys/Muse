import React, { useState, useEffect, useRef } from 'react';
import { Icons } from '../constants';
import { SelectionState } from '../types';

interface FloatingMenuProps {
  selectionState: SelectionState;
  onClose: () => void;
  onSubmit: (instruction: string) => void;
}

const FloatingMenu: React.FC<FloatingMenuProps> = ({ selectionState, onClose, onSubmit }) => {
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectionState.isVisible && inputRef.current) {
      inputRef.current.focus();
    }
  }, [selectionState.isVisible]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      onSubmit(inputValue);
      setInputValue('');
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const quickActions = [
    { label: "Make shorter", prompt: "Make this selection more concise and shorter." },
    { label: "Make professional", prompt: "Rewrite this to sound more professional and authoritative." },
    { label: "Fix grammar", prompt: "Fix any grammar or spelling mistakes in this text." },
    { label: "Expand", prompt: "Expand on this idea with more detail." },
  ];

  if (!selectionState.isVisible) return null;

  // Calculate position (centered above selection)
  const style: React.CSSProperties = {
    position: 'fixed',
    top: Math.max(10, selectionState.top - 60) + 'px', // 60px above selection, but not offscreen
    left: Math.max(10, Math.min(window.innerWidth - 320, selectionState.left)) + 'px', // Keep within bounds
    zIndex: 50,
  };

  return (
    <div 
      ref={menuRef}
      style={style}
      className="w-[300px] md:w-[400px] bg-white rounded-xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden animate-slide-up"
    >
      <div className="p-1 bg-gradient-to-r from-violet-500 to-fuchsia-500">
        <div className="bg-white rounded-lg flex items-center p-2 gap-2">
          <Icons.Sparkles className="w-4 h-4 text-violet-600 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            className="flex-1 bg-transparent border-none outline-none text-sm text-gray-800 placeholder-gray-400"
            placeholder="Ask AI to edit..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button 
            onClick={() => inputValue.trim() && onSubmit(inputValue)}
            className="p-1 hover:bg-gray-100 rounded-md transition-colors"
          >
            <Icons.ChevronRight className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </div>
      
      <div className="bg-gray-50 p-2 flex flex-wrap gap-1">
        {quickActions.map((action) => (
          <button
            key={action.label}
            onClick={() => onSubmit(action.prompt)}
            className="text-xs px-2 py-1 bg-white border border-gray-200 rounded-md text-gray-600 hover:text-violet-600 hover:border-violet-200 hover:bg-violet-50 transition-colors"
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default FloatingMenu;
