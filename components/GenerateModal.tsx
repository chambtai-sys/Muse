import React, { useState, useRef } from 'react';
import { Icons } from '../constants';
import { generateDraft } from '../services/geminiService';

interface GenerateModalProps {
  onClose: () => void;
  onInsert: (text: string) => void;
}

const GenerateModal: React.FC<GenerateModalProps> = ({ onClose, onInsert }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newImages: string[] = [];
      Array.from(e.target.files).forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            setImages(prev => [...prev, reader.result as string]);
          }
        };
        // Fix: Explicitly cast file to Blob to satisfy TypeScript which might infer it as unknown
        reader.readAsDataURL(file as Blob);
      });
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsLoading(true);
    try {
      const draft = await generateDraft(prompt, images);
      onInsert(draft);
      onClose();
    } catch (e) {
      alert("Failed to generate content.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl p-6 animate-slide-up flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            {/* Fix: Icons.Wand2 does not exist in Icons map, use Icons.Magic */}
            <Icons.Magic className="w-5 h-5 text-violet-600" />
            Generate Draft
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <Icons.Close className="w-5 h-5" />
          </button>
        </div>

        <textarea 
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe what you want to write about..."
          className="w-full h-32 p-3 bg-gray-50 rounded-xl border border-gray-200 focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none resize-none text-sm"
        />

        {images.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {images.map((img, idx) => (
              <div key={idx} className="relative w-16 h-16 shrink-0 rounded-lg overflow-hidden border border-gray-200">
                <img src={img} alt="attachment" className="w-full h-full object-cover" />
                <button 
                  onClick={() => setImages(prev => prev.filter((_, i) => i !== idx))}
                  className="absolute top-0 right-0 bg-black/50 text-white p-0.5"
                >
                  <Icons.Close className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-between items-center pt-2">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 text-xs font-medium text-gray-500 hover:text-violet-600 transition-colors"
          >
            <Icons.Upload className="w-4 h-4" />
            Attach Images
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              multiple 
              onChange={handleFileChange}
            />
          </button>

          <button
            onClick={handleGenerate}
            disabled={!prompt.trim() || isLoading}
            className="flex items-center gap-2 bg-violet-600 text-white px-4 py-2 rounded-lg hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isLoading ? <Icons.Loading className="w-4 h-4 animate-spin" /> : <Icons.Sparkles className="w-4 h-4" />}
            Generate
          </button>
        </div>
      </div>
    </div>
  );
};

export default GenerateModal;