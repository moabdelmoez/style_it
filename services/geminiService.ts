
import { GoogleGenAI, Modality, Part } from "@google/genai";
import type { ImageData } from "../types";

const MODEL_NAME = 'gemini-2.5-flash-image-preview';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTryOnImage = async (baseImage: ImageData, styleImages: ImageData[]): Promise<string[]> => {
  try {
    const parts: Part[] = [
      { text: "Take the clothing items from the following images and realistically place them on the person in the main image. This is for a virtual try-on. Maintain the person's pose and the background of the main image." },
      {
        inlineData: {
          data: baseImage.base64,
          mimeType: baseImage.mimeType,
        },
      },
      ...styleImages.map(img => ({
        inlineData: {
          data: img.base64,
          mimeType: img.mimeType,
        },
      })),
    ];

    const result = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    const generatedImages: string[] = [];
    if (result.candidates && result.candidates.length > 0) {
      for (const part of result.candidates[0].content.parts) {
        if (part.inlineData) {
          generatedImages.push(part.inlineData.data);
        }
      }
    }

    if (generatedImages.length === 0) {
      throw new Error("The AI did not return any images. Try using different images or a more specific prompt.");
    }

    return generatedImages;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("An error occurred while communicating with the AI model.");
  }
};
