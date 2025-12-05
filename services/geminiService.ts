import { GoogleGenAI } from "@google/genai";

// Initialize the Gemini API client
// Note: process.env.API_KEY is injected by the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a short, aesthetic description for a photography spot based on an image.
 * @param base64Image The base64 encoded image string (without the data:image/xxx;base64, prefix if possible, but helper handles cleaning).
 * @returns The generated description text.
 */
export const generateSpotDescription = async (base64Image: string): Promise<string> => {
  try {
    // Clean the base64 string if it contains the header
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpg|jpeg|webp);base64,/, "");

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg', // Assuming JPEG/PNG, model handles standard types well
              data: cleanBase64
            }
          },
          {
            text: "Analyze this photo and write a very short, poetic, and useful description for a photographer's location guide. Focus on lighting, composition potential, and mood. Keep it under 40 words."
          }
        ]
      }
    });

    return response.text || "Could not generate description.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to analyze image.");
  }
};
