import { GoogleGenAI, Type } from "@google/genai";
import { MODEL_FAST, MODEL_SMART } from "../constants";

// Initialize the API client
// Note: API Key must be in process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Edit specific text based on instruction
 */
export const editSelection = async (
  selection: string,
  instruction: string,
  fullContext: string
): Promise<string> => {
  try {
    const prompt = `
    You are an expert editor. 
    User Context: The user is writing a document.
    Full Document Context: "${fullContext.slice(0, 5000)}..." (truncated if too long)
    
    Task: Rewrite the following specific text selection based strictly on the user's instruction.
    Target Selection: "${selection}"
    User Instruction: "${instruction}"
    
    Output ONLY the rewritten text. Do not add quotes or markdown unless requested. Do not explain.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_FAST, // Use Flash for speed in inline edits
      contents: prompt,
      config: {
        temperature: 0.7,
      }
    });

    return response.text?.trim() || selection;
  } catch (error) {
    console.error("Error editing selection:", error);
    throw error;
  }
};

/**
 * Generate new content from a prompt (and optional files)
 */
export const generateDraft = async (
  prompt: string,
  base64Images: string[] = []
): Promise<string> => {
  try {
    const parts: any[] = [{ text: prompt }];
    
    // Add images if present
    base64Images.forEach(img => {
      // Assuming base64 string is like "data:image/png;base64,..."
      const [mimeTypePart, dataPart] = img.split(';base64,');
      const mimeType = mimeTypePart.split(':')[1];
      
      parts.push({
        inlineData: {
          mimeType: mimeType,
          data: dataPart
        }
      });
    });

    const response = await ai.models.generateContent({
      model: base64Images.length > 0 ? 'gemini-2.5-flash-image' : MODEL_SMART,
      contents: { parts },
      config: {
        systemInstruction: "You are a world-class writer. Generate high-quality, engaging content.",
        thinkingConfig: { thinkingBudget: 1024 } // Use a bit of thinking for a good draft
      }
    });

    return response.text?.trim() || "";
  } catch (error) {
    console.error("Error generating draft:", error);
    throw error;
  }
};

/**
 * Proactively review the text and provide suggestions
 */
export const reviewDocument = async (content: string): Promise<any[]> => {
  try {
    const prompt = `
    Review the following text and provide 3-5 high-impact suggestions to improve it.
    Focus on clarity, tone, and flow.
    
    Text to review:
    "${content.slice(0, 10000)}"
    `;

    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              originalText: { type: Type.STRING, description: "The exact snippet from the text being critiqued" },
              suggestedText: { type: Type.STRING, description: "The better version" },
              explanation: { type: Type.STRING, description: "Why this change is good" },
              type: { type: Type.STRING, enum: ["clarity", "tone", "grammar", "expansion"] }
            },
            required: ["originalText", "suggestedText", "explanation", "type"]
          }
        }
      }
    });

    const jsonText = response.text || "[]";
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error reviewing document:", error);
    return [];
  }
};

/**
 * Chat with the document context
 */
export const chatWithDocument = async (
  history: { role: 'user' | 'model', content: string }[],
  currentDocument: string,
  newMessage: string
) => {
  try {
    const chat = ai.chats.create({
      model: MODEL_FAST,
      history: [
        {
          role: 'user',
          parts: [{ text: `Here is the document I am working on. Use it as context for our conversation: \n\n ${currentDocument}` }]
        },
        {
          role: 'model',
          parts: [{ text: "Understood. I have read the document and am ready to help you with it." }]
        },
        ...history.map(h => ({
          role: h.role,
          parts: [{ text: h.content }]
        }))
      ],
      config: {
        systemInstruction: "You are a helpful writing assistant. Answer questions briefly and directly."
      }
    });

    const result = await chat.sendMessageStream({ message: newMessage });
    return result;

  } catch (error) {
    console.error("Error in chat:", error);
    throw error;
  }
};