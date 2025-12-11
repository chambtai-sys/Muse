import { 
  PenLine, 
  Sparkles, 
  MessageSquare, 
  Check, 
  X, 
  Loader2, 
  ChevronRight, 
  ChevronLeft, 
  Wand2,
  FileText,
  Upload,
  RefreshCw,
  Zap,
  Maximize2,
  Minimize2,
  Download,
  Printer
} from 'lucide-react';

// Models
export const MODEL_FAST = 'gemini-2.5-flash';
export const MODEL_SMART = 'gemini-3-pro-preview';
export const MODEL_VISION = 'gemini-2.5-flash-image';

// Icons map for easy usage
export const Icons = {
  Pen: PenLine,
  Sparkles: Sparkles,
  Chat: MessageSquare,
  Check: Check,
  Close: X,
  Loading: Loader2,
  ChevronRight: ChevronRight,
  ChevronLeft: ChevronLeft,
  Magic: Wand2,
  File: FileText,
  Upload: Upload,
  Refresh: RefreshCw,
  Zap: Zap,
  Expand: Maximize2,
  Collapse: Minimize2,
  Download: Download,
  Print: Printer
};

export const INITIAL_CONTENT = `# The Future of Creativity

Creativity is not just about human intuition anymore. It's becoming a collaborative dance between human intent and machine capability.

When we write, we often struggle with the "blank page" problem. We stare at the cursor, waiting for inspiration to strike. But what if the cursor could stare back, ready to help?

Imagine a world where your writing tool understands not just the syntax of your language, but the goal of your argument.`;