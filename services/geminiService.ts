import { GoogleGenAI, Type } from "@google/genai";
import { GameEvent, DreamId } from "../types";

// Standard fallback events if API is not available or fails
// These are in Base USD, we will scale them
const FALLBACK_EVENTS_BASE: GameEvent[] = [
  { description: "Vous avez trouvé une petite somme par terre !", moneyChange: 100, happinessChange: 2 },
  { description: "Réparation imprévue de la voiture.", moneyChange: -500, happinessChange: -5 },
  { description: "Prime de performance au travail !", moneyChange: 1000, happinessChange: 5 },
  { description: "Vous avez attrapé un rhume.", moneyChange: -50, happinessChange: -2 },
  { description: "Une vieille tante vous lègue une petite somme.", moneyChange: 2000, happinessChange: 5 },
  { description: "Inflation : le coût de la vie augmente.", moneyChange: -1000, happinessChange: -5 },
];

export const generateYearlyEvent = async (
  jobTitle: string,
  year: number,
  currentHappiness: number,
  currencySymbol: string,
  currentSalary: number,
  currencyRate: number,
  ownedDreams: DreamId[],
  insuredDreams: DreamId[]
): Promise<GameEvent> => {
  // Helper to scale fallback events
  const getScaledFallback = () => {
    const event = FALLBACK_EVENTS_BASE[Math.floor(Math.random() * FALLBACK_EVENTS_BASE.length)];
    return {
      ...event,
      moneyChange: Math.round(event.moneyChange * currencyRate)
    };
  };

  if (!process.env.API_KEY) {
    console.warn("No API_KEY found, using fallback event.");
    return getScaledFallback();
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Provide context about the actual numerical values the player sees
    const prompt = `
      Génère un événement aléatoire pour un jeu de simulation de vie.
      Le joueur est un ${jobTitle}, nous sommes à l'année ${year} de sa carrière.
      Son bonheur actuel est de ${currentHappiness}.
      Il gagne environ ${currentSalary} ${currencySymbol} par an.
      
      Biens possédés (Rêves) : ${ownedDreams.join(', ') || 'Aucun'}.
      Biens assurés : ${insuredDreams.join(', ') || 'Aucun'}.

      RÈGLES CRITIQUES :
      1. Si l'événement implique un dommage sur un bien (accident voiture, incendie maison, tempête yacht, faillite entreprise), vérifie s'il est ASSURÉ.
      2. Si le bien est ASSURÉ : Le coût financier (moneyChange) doit être 0 (l'assurance paie). Le bonheur peut quand même baisser un peu.
      3. Si le bien est NON ASSURÉ : Le coût financier doit être ÉLEVÉ (négatif) car le joueur paie les réparations de sa poche.
      
      L'événement doit être court (max 15 mots).
      Il doit avoir un impact financier (positif ou négatif) cohérent avec son salaire et la devise (${currencySymbol}).
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING },
            moneyChange: { type: Type.NUMBER, description: "Montant positif ou négatif dans la devise du joueur" },
            happinessChange: { type: Type.NUMBER, description: "Points positifs ou négatifs" },
          },
          required: ["description", "moneyChange", "happinessChange"],
        },
      },
    });

    const text = response.text;
    if (text) {
      return JSON.parse(text) as GameEvent;
    }
    throw new Error("No text returned");
  } catch (error) {
    console.error("Gemini generation failed:", error);
    return getScaledFallback();
  }
};