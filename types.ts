export enum EditorMode {
  WRITE = 'WRITE',
  REVIEW = 'REVIEW',
}

export interface Suggestion {
  id: string;
  originalText: string;
  suggestedText: string;
  explanation: string;
  type: 'grammar' | 'clarity' | 'tone' | 'expansion';
  startIndex?: number; // Approximate index if we can track it
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export interface EditorState {
  content: string;
  lastSaved: Date | null;
  isGenerating: boolean;
}

export interface AiRequestOptions {
  selection?: string;
  instruction: string;
  fullContext: string;
  files?: File[];
}

export interface SelectionState {
  text: string;
  start: number;
  end: number;
  top: number;
  left: number;
  isVisible: boolean;
}
