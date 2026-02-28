import { GoogleGenAI, Modality } from "@google/genai";
import { convertPcmToMp3 } from '../utils/audioUtils';

export const enhanceTextWithGemini = async (text: string, style: string, language: string = 'Arabic', dialect: string = 'msa'): Promise<string> => {
  try {
    const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
    const model = 'gemini-3-flash-preview';
    
    let dialectInstruction = '';
    
    // Dialect Engineering
    if (language === 'ar') {
        switch (dialect) {
            case 'egypt':
                dialectInstruction = `
                CRITICAL: Rewrite this strictly in **Authentic Egyptian Slang (Masri)**. 
                Use words like 'ya basha', 'keda', 'msh', '3ayez', 'el naharda'.
                Make it sound like a real person from Cairo talking.
                `;
                break;
            case 'saudi':
                dialectInstruction = `
                CRITICAL: Rewrite this strictly in **Authentic Saudi/Khaleeji Dialect**.
                Use words like 'ya tawil al-omar', 'abshir', 'hina', 'shlonak'.
                Make it sound like a local Saudi citizen.
                `;
                break;
            default:
                dialectInstruction = `Rewrite this in strong, professional Modern Standard Arabic (Fusha).`;
        }
    } else {
        dialectInstruction = "Rewrite in natural, native-level English.";
    }

    const prompt = `
      You are a world-class Voice Over Scriptwriter.
      ${dialectInstruction}
      
      Target Voice Style: "${style}"
      
      INSTRUCTIONS FOR HUMAN-LIKE EMOTION:
      1. The output MUST sound 100% human, not robotic.
      2. Insert punctuation (commas, ellipses '...') liberally to force the TTS engine to breathe and pause naturally.
      3. Focus on the *emotion* of the text. If it's a sad story, make the phrasing melancholic. If it's hype, make it punchy.
      4. Do NOT include scene descriptions like [music plays] or [sighs] in brackets. Only write the spoken words.
      5. Keep the output plain text only.
      
      Original Text: "${text}"
    `;

    const response = await genAI.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text?.trim() || text;
  } catch (error) {
    console.error("Enhance Text Error:", error);
    throw error;
  }
};

export const generateSpeechWithGemini = async (text: string, voiceId: string): Promise<Blob> => {
  try {
    const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
    
    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: voiceId
            }
          }
        }
      }
    });

    if (!response.candidates || response.candidates.length === 0) {
      throw new Error("No candidates returned from Gemini.");
    }

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (!base64Audio) {
      throw new Error("No audio data returned from Gemini.");
    }

    // Convert to MP3 Blob (High Quality 128kbps Mono)
    // Gemini output is 24000Hz.
    return convertPcmToMp3(base64Audio, 24000);
  } catch (error) {
    console.error("TTS Generation Error:", error);
    throw error;
  }
};