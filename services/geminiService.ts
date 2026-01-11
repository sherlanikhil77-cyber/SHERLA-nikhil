
import { GoogleGenAI, Type } from "@google/genai";
import { TripPlan, VibeType, Destination } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Generic retry wrapper for Gemini API calls to handle rate limits (429 errors)
 */
async function callWithRetry<T>(
  apiCall: () => Promise<T>,
  maxRetries = 3,
  baseDelay = 2000
): Promise<T> {
  let lastError: any;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await apiCall();
    } catch (error: any) {
      lastError = error;
      const isRateLimit = error?.message?.includes('429') || error?.status === 429 || error?.code === 429;
      
      if (isRateLimit && attempt < maxRetries) {
        const delay = Math.pow(2, attempt) * baseDelay + Math.random() * 1000;
        console.warn(`Gemini API rate limit hit. Retrying in ${Math.round(delay)}ms... (Attempt ${attempt + 1}/${maxRetries})`);
        await sleep(delay);
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

export const discoverDestinations = async (vibe: VibeType): Promise<Destination[]> => {
  return callWithRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Suggest 3 top travel destinations for a "${vibe}" vibe. Include name, a short description, best time to visit, 3 highlights, and estimated daily cost in INR.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              bestTimeToVisit: { type: Type.STRING },
              highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
              vibe: { type: Type.STRING },
              estimatedCostPerDay: { type: Type.NUMBER }
            },
            required: ["name", "description", "bestTimeToVisit", "highlights", "vibe", "estimatedCostPerDay"]
          }
        }
      }
    });

    try {
      return JSON.parse(response.text || '[]');
    } catch (e) {
      console.error("Failed to parse discoverDestinations response", e);
      return [];
    }
  });
};

export const generateItinerary = async (params: {
  source: string;
  destination: string;
  duration: number;
  travelers: number;
  budget: 'Budget' | 'Standard' | 'Luxury';
  vibe: VibeType;
}): Promise<TripPlan> => {
  return callWithRetry(async () => {
    const prompt = `Generate a detailed ${params.duration}-day travel itinerary from ${params.source} to ${params.destination} for ${params.travelers} people. 
    Vibe: ${params.vibe}. Budget category: ${params.budget}. 
    Include daily activities (morning, afternoon, evening) with costs in INR. 
    Provide a total budget breakdown (transport, accommodation, food, activities).`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            source: { type: Type.STRING },
            destination: { type: Type.STRING },
            durationDays: { type: Type.NUMBER },
            travelers: { type: Type.NUMBER },
            budgetType: { type: Type.STRING },
            currency: { type: Type.STRING },
            vibe: { type: Type.STRING },
            itinerary: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.NUMBER },
                  activities: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        time: { type: Type.STRING },
                        title: { type: Type.STRING },
                        description: { type: Type.STRING },
                        location: { type: Type.STRING },
                        cost: { type: Type.NUMBER }
                      }
                    }
                  }
                }
              }
            },
            budgetBreakdown: {
              type: Type.OBJECT,
              properties: {
                transport: { type: Type.NUMBER },
                accommodation: { type: Type.NUMBER },
                food: { type: Type.NUMBER },
                activities: { type: Type.NUMBER },
                total: { type: Type.NUMBER }
              }
            }
          }
        }
      }
    });

    try {
      return JSON.parse(response.text || '{}');
    } catch (e) {
      console.error("Failed to parse generateItinerary response", e);
      throw new Error("Invalid itinerary data received from AI");
    }
  });
};

export const generateLocationImage = async (locationName: string, context?: string): Promise<string | null> => {
  return callWithRetry(async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `A cinematic, high-quality professional travel photography of ${locationName} ${context ? `in ${context}` : ''}, stunning landscape, iconic view, vibrant lighting, 4k, wide angle.` }]
      },
      config: {
        imageConfig: { aspectRatio: "16:9" }
      }
    });

    const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    if (part?.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
    return `https://picsum.photos/seed/${encodeURIComponent(locationName)}/800/450`;
  }, 2, 3000).catch(() => {
    // Return fallback image if all retries fail for image generation
    return `https://picsum.photos/seed/${encodeURIComponent(locationName)}/800/450`;
  });
};
