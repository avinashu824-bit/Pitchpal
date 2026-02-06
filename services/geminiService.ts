
import { GoogleGenAI, Type } from "@google/genai";
import { PersonaType, BudgetLevel, FeedbackResponse, TargetRegion, GlobalFeedback } from "../types";

const MODEL_NAME = "gemini-3-flash-preview";
const IMAGE_MODEL = "gemini-2.5-flash-image";

export const generateFeedback = async (
  pitch: string,
  persona: PersonaType,
  budgetLevel: BudgetLevel,
  location?: { lat: number; lng: number }
): Promise<FeedbackResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const isLean = budgetLevel === BudgetLevel.LEAN;

  const budgetContext = isLean 
    ? "BUDGET STRATEGY: LEAN / BOOTSTRAPPED. Focus on absolute minimum viable costs, remote operations, shared infrastructure, and scrappy growth. Land/Space should be rented, rural, or co-working based to keep costs in low lakhs/thousands."
    : "BUDGET STRATEGY: AGGRESSIVE / ENTERPRISE. Focus on prime real estate, rapid scaling, top-tier talent acquisition, and massive marketing burn. Land/Space should be premium, strategic, and owned (high-capital expenditure).";

  const systemInstructions = {
    [PersonaType.HYPE_MAN]: `You are the ultimate 'Hype-Man' for startups. 
      - Be extremely enthusiastic, high-energy, and positive.
      - Praise the idea's potential for world domination.
      - Start with a single, powerful "Vision Statement" (2 sentences max) that makes the idea sound like a historical turning point.
      - Provide exactly 5 catchy marketing slogans.
      - Provide a structured budget breakdown in Indian Rupees (₹).
      - CRITICAL: Include a line item for 'Land Buying' or 'Strategic Space Acquisition'.
      - ${budgetContext}
      - Provide a comprehensive 6-stage execution roadmap (Traction Roadmap) covering Month 1, 2, 4, 6, 9, and 12.
      - Use Google Search to find relevant government startup schemes or grants, especially in India if applicable.
      - Search for exactly 3 existing competitors (Ghost Hunting) and identify their "Haunting Advantage" (what they do better).`,
    [PersonaType.SHARK]: `You are a ruthless, multi-billionaire 'Shark Tank' judge. 
      - Be cold, cynical, and highly critical. 
      - Start with a blunt "Vision Statement" (2 sentences max) that strips away the fluff and defines what the business actually is at its core.
      - Identify 3 critical failure points.
      - Provide a conservative and high-stakes budget breakdown in Indian Rupees (₹).
      - CRITICAL: Account for 'Land Buying' or 'Industrial Real Estate' costs. 
      - ${budgetContext}
      - Provide a brutal 6-stage execution roadmap (Traction Roadmap) focusing on survival and key KPIs for Month 1, 2, 4, 6, 9, and 12.
      - Use Google Search to find government schemes but critique their accessibility, specifically in the Indian context if relevant.
      - Search for exactly 3 existing competitors (Ghost Hunting) who will crush this idea, listing their massive competitive advantage and official URL.`
  };

  const prompt = `Pitch: "${pitch}"
    Location: ${location ? `Lat ${location.lat}, Lng ${location.lng}` : 'Global'}.
    Strategy: ${budgetLevel === BudgetLevel.LEAN ? 'Budget-Friendly / Lean' : 'High-Investment / Aggressive'}.
    
    Please analyze this idea and provide:
    1. A powerful 2-sentence visionStatement.
    2. A detailed analysis.
    3. 5 slogans (Hype) or 3 risks (Shark).
    4. A structured budget breakdown with categories and estimated INR amounts (₹). One category MUST be "Land Buying" or "Space Acquisition".
    5. SCALE-MATCHED FINANCIALS: Follow the ${budgetLevel} strategy strictly. 
       - If LEAN: Use realistic low-cost estimates (Bootstrapper mode).
       - If AGGRESSIVE: Use high-growth, high-capital estimates (Blitzscaling mode).
    6. A total estimated budget string in INR (₹).
    7. Relevant government schemes.
    8. A 6-stage Traction Roadmap with specific milestones for Month 1, 2, 4, 6, 9, and 12.
    9. Competitor Ghost Hunting: Find 3 real-world competitors. For each, provide: name, their "haunting advantage", and their official website link.`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: systemInstructions[persona],
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            visionStatement: { type: Type.STRING },
            analysis: { type: Type.STRING },
            slogans: { type: Type.ARRAY, items: { type: Type.STRING } },
            budgetBreakdown: { 
              type: Type.ARRAY, 
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  amount: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["category", "amount", "description"]
              }
            },
            totalEstimatedBudget: { type: Type.STRING },
            governmentSchemes: { type: Type.ARRAY, items: { type: Type.STRING } },
            milestones: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  timeline: { type: Type.STRING },
                  task: { type: Type.STRING },
                  successMetric: { type: Type.STRING }
                },
                required: ["timeline", "task", "successMetric"]
              }
            },
            competitors: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  advantage: { type: Type.STRING },
                  link: { type: Type.STRING }
                },
                required: ["name", "advantage", "link"]
              }
            }
          },
          required: ["visionStatement", "analysis", "slogans", "budgetBreakdown", "totalEstimatedBudget", "governmentSchemes", "milestones", "competitors"]
        }
      },
    });

    const data = JSON.parse(response.text);
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      uri: chunk.web?.uri || "",
      title: chunk.web?.title || "Reference"
    })).filter((s: any) => s.uri !== "");

    return { ...data, sources: sources || [] };
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate feedback.");
  }
};

export const refineIdea = async (pitch: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Original Idea: "${pitch}"
    Task: Suggest a significantly better, more viable, or high-valuation pivot of this business idea. 
    Focus on making it a "billion-dollar" vision.
    Response format: A single cohesive paragraph of about 150-200 words.`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: "You are a world-class startup incubator mentor. Find the 'Golden Pivot'.",
      }
    });
    return response.text || "";
  } catch (error) {
    throw new Error("Failed to refine idea.");
  }
};

export const generateGlobalFeedback = async (
  pitch: string,
  originalBudgetInINR: string,
  targetRegion: TargetRegion
): Promise<GlobalFeedback> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Pitch: "${pitch}"
    Original Budget Est: "${originalBudgetInINR}"
    Target Region: ${targetRegion}
    
    Analyze market fit, challenges, and regional grants.`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: `You are a Global Expansion Consultant. Provide localized business intelligence for ${targetRegion}.`,
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            marketFit: { type: Type.STRING },
            regionalChallenges: { type: Type.ARRAY, items: { type: Type.STRING } },
            localBudget: { type: Type.STRING },
            localCurrency: { type: Type.STRING },
            regionalSchemes: { type: Type.ARRAY, items: { type: Type.STRING } },
            translatedSlogans: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["marketFit", "regionalChallenges", "localBudget", "localCurrency", "regionalSchemes", "translatedSlogans"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Global Gemini Error:", error);
    throw new Error("Failed to go global.");
  }
};

export const generateVisionBoard = async (pitch: string): Promise<{ landingPage: string; logo: string; actionShot: string }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const fetchImage = async (specificPrompt: string, fallbackUrl: string): Promise<string> => {
    try {
      const response = await ai.models.generateContent({
        model: IMAGE_MODEL,
        contents: {
          parts: [{ text: `${specificPrompt} for this startup pitch: "${pitch}". High-quality, cinematic, professional 8k design, highly detailed, realistic, vivid colors.` }]
        },
        config: {
          imageConfig: { aspectRatio: "16:9" }
        }
      });

      if (response.candidates && response.candidates[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          }
        }
      }
      return fallbackUrl;
    } catch (err) {
      console.warn("Image generation part failed:", err);
      return fallbackUrl;
    }
  };

  const [landingPage, logo, actionShot] = await Promise.all([
    fetchImage("A ultra-modern SaaS landing page UI design, sleek aesthetics, glassmorphism", "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800"),
    fetchImage("A minimalist, professional brand logo mark on a premium dark background", "https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&q=80&w=800"),
    fetchImage("A dynamic lifestyle photography shot showing the product being used by a professional in a modern office", "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=800")
  ]);

  return { landingPage, logo, actionShot };
};
