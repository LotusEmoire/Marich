
import { GoogleGenAI, Type } from "@google/genai";

// Поддержка как локального окружения, так и Vite (для хостингов)
const apiKey = (import.meta as any).env?.VITE_API_KEY || process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateJobDetails = async (level: number) => {
  if (!apiKey) {
    console.warn("API Key not found. Using fallback job.");
    return fallbackJob(level);
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a funny, gritty job description for a welder in a 90s post-Soviet setting. The player is skill level ${level}. Keep it short (2 sentences).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            reward: { type: Type.NUMBER }
          },
          required: ["title", "description", "reward"]
        }
      }
    });

    const data = JSON.parse(response.text || '{}');
    return data;
  } catch (error) {
    console.error("Gemini failed, using fallback job.", error);
    return fallbackJob(level);
  }
};

const fallbackJob = (level: number) => ({
  title: "Сварка трубы в подвале",
  description: "Труба течет уже неделю, соседи злые. Сделай нормально, получишь чекушку... то есть деньги.",
  reward: 150 + (level * 50)
});
