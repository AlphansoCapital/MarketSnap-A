
import { GoogleGenAI } from "@google/genai";

const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY as string });
};

export const processProductImage = async (
  base64Image: string,
  mimeType: string,
  prompt: string
): Promise<string> => {
  const ai = getAIClient();
  
  // Enhanced hyper-realistic category-aware system instruction
  const hyperRealInstruction = `
    INSTRUCTION: 
    1. ANALYZE the product in the input image to identify its category (e.g., footwear, electronics, cosmetics, food).
    2. REPLACE the background with a hyper-realistic environment based on this request: "${prompt}".
    3. PHYSICS & LIGHTING:
       - Match the light direction and color temperature of the new environment to the product.
       - Render realistic contact shadows (ambient occlusion) where the product touches the surface.
       - If the surface is reflective, render accurate, blurred reflections of the product.
       - Use professional depth of field (bokeh) to separate the product from the background.
    4. QUALITY: The final output must look like a high-end commercial photograph from an 8k full-frame camera. No AI artifacts.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: hyperRealInstruction,
          },
        ],
      },
    });

    let imageUrl = '';
    
    if (response.candidates && response.candidates[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    if (!imageUrl) {
      throw new Error("No image data returned from Gemini");
    }

    return imageUrl;
  } catch (error) {
    console.error("Gemini AI Error:", error);
    throw error;
  }
};
