
import { GoogleGenAI, Type } from "@google/genai";

export interface Country {
  name: string;
  code: string;
  location: string;
  continent: string;
}

export interface QuizData {
  options: string[];
  answer: string;
}

export interface QuizQuestion {
    country: Country;
    quiz: QuizData;
}

const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable not set");
  }
  return new GoogleGenAI({ apiKey });
};

const shuffleArray = (array: string[]) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

const languageMap: Record<string, string> = {
  en: 'English',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  ja: 'Japanese',
  ar: 'Arabic'
};

export const getQuizBatch = async (level: number = 1, count: number = 10, excludedCountries: string[] = [], languageCode: string = 'en'): Promise<QuizQuestion[]> => {
    console.log(`[Gemini] Fetching quiz batch for level ${level} in ${languageCode}...`);
    try {
        const ai = getAiClient();
        const targetLanguage = languageMap[languageCode] || 'English';
        
        let difficultyTier = "";
        let strictExclusion = "";

        switch(level) {
          case 1: 
            difficultyTier = "FAMOUS WORLD POWERS ONLY. Think of G20 nations and major tourist hubs (e.g., France, USA, Japan, Brazil, Italy).";
            break;
          case 2: 
            difficultyTier = "WELL-KNOWN REGIONAL NATIONS. Countries that are significant but not always top-tier global superpowers (e.g., Poland, Vietnam, Argentina, Turkey, Sweden).";
            break;
          case 3: 
            difficultyTier = "INTERMEDIATE GEOGRAPHY. Medium-sized nations with recognizable names (e.g., Kazakhstan, Kenya, Norway, Chile, Malaysia).";
            break;
          case 4: 
            difficultyTier = "OBSCURE NATIONS. Focus on tiny islands, remote territories, and rarely mentioned countries. (e.g., Suriname, Bhutan, Comoros, Kiribati, Belize).";
            strictExclusion = "CRITICAL: ABSOLUTELY DO NOT use any G20 nations or major European/American powers from Level 1.";
            break;
          case 5: 
            difficultyTier = "THE MOST OBSCURE NATIONS ON EARTH. Microstates, remote islands, and territories that are extremely difficult for general knowledge. (e.g., Nauru, Palau, Saint Kitts and Nevis, Djibouti, Niue).";
            break;
          default: 
            difficultyTier = "Diverse global countries.";
        }

        // We provide a much larger exclusion context
        const listToExclude = excludedCountries.length > 0 ? excludedCountries.slice(-80).join(', ') : 'none';

        const prompt = `Geography Expert Task:
        Generate a ${count}-question quiz batch in ${targetLanguage}.
        
        DIFFICULTY GUIDELINE: ${difficultyTier}
        ${strictExclusion}
        
        EXCLUSION LIST (DO NOT USE THESE): ${listToExclude}

        Format Requirements:
        - Return a JSON array of objects.
        - Each object must have:
          1. countryName (string)
          2. countryCode (2-letter ISO)
          3. continent (string)
          4. locationDescription (1 short sentence)
          5. options (array of 3 distinct cities)
          6. correctAnswer (the capital city)

        Ensure the correct answer is one of the options.`;
        
        const aiPromise = ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: [{ parts: [{ text: prompt }] }],
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            countryName: { type: Type.STRING },
                            countryCode: { type: Type.STRING },
                            continent: { type: Type.STRING },
                            locationDescription: { type: Type.STRING },
                            options: { type: Type.ARRAY, items: { type: Type.STRING } },
                            correctAnswer: { type: Type.STRING }
                        },
                        required: ['countryName', 'countryCode', 'continent', 'locationDescription', 'options', 'correctAnswer']
                    }
                },
                temperature: 0.7,
            }
        });

        const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error("Request timed out. Please check your connection and try again.")), 15000)
        );

        const response = await Promise.race([aiPromise, timeoutPromise]) as any;
        
        const text = response.text;
        if (!text) throw new Error("AI returned empty response");
        
        let data;
        try {
            data = JSON.parse(text.trim());
        } catch {
            console.error("JSON Parse Error. Raw text:", text);
            throw new Error("Failed to parse quiz data. Please try again.");
        }

        if (!Array.isArray(data)) {
            throw new Error("AI returned invalid data format");
        }

        return data.map((item: any) => ({
            country: {
                name: item.countryName,
                code: item.countryCode,
                location: item.locationDescription,
                continent: item.continent,
            },
            quiz: {
                options: shuffleArray(item.options),
                answer: item.correctAnswer,
            },
        }));

    } catch(error) {
        console.error("Quiz Fetching Error:", error);
        throw error;
    }
};
