
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateExplanation(question: string, correctAnswer: string) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide a succinct, one-sentence explanation for why "${correctAnswer}" is the correct answer to the question: "${question}".`,
      config: {
        maxOutputTokens: 100,
        temperature: 0.7,
      }
    });
    return response.text?.trim() || "No explanation available.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The answer is verified as correct based on provided settings.";
  }
}

export async function suggestQuestions(topic: string, count: number = 3) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate ${count} quiz questions about ${topic} in JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              type: { type: Type.STRING, enum: ["MCQ", "TRUE_FALSE"] },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.STRING },
              explanation: { type: Type.STRING },
              points: { type: Type.NUMBER }
            },
            required: ["text", "type", "correctAnswer", "points"]
          }
        }
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Gemini Error:", error);
    return [];
  }
}
