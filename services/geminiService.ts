import { GoogleGenAI, Type } from "@google/genai";
import type {
  StateSearchFormState,
  StateSearchResult,
  CitySearchFormState,
  CitySearchResult,
  BusinessSearchFormState,
  BusinessSearchResult,
  ApiResult,
  GroundingChunk,
} from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = 'gemini-2.5-flash';

/**
 * Parses a JSON string from the AI's text response.
 * The AI may return JSON within a markdown code block, which this function handles.
 * @param text The text response from the AI.
 * @returns The parsed JSON object.
 * @throws An error if the JSON is invalid.
 */
const parseJsonResponse = <T>(text: string): T => {
  try {
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch && jsonMatch[1]) {
      return JSON.parse(jsonMatch[1]) as T;
    }
    // Fallback for cases where AI might forget the markdown block
    const likelyJson = text.substring(text.indexOf('['));
    return JSON.parse(likelyJson) as T;
  } catch (error) {
    console.error("Failed to parse JSON response:", text, error);
    // If parsing fails, return an empty array to avoid crashing the app.
    return [] as T;
  }
};

/**
 * Finds states or provinces within a given country using the Gemini API.
 * @param formState The search criteria from the state search form.
 * @returns A promise that resolves to an array of state search results.
 */
export async function findStates(formState: StateSearchFormState): Promise<StateSearchResult[]> {
  const { countryName, resultsLimit, userQuery } = formState;

  const prompt = `
    Find the top ${resultsLimit} states/provinces in ${countryName}.
    For each state/province, provide its name, the approximate number of administrative areas (like cities, towns, counties), and its estimated population.
    ${userQuery ? `Consider the following user query: "${userQuery}".` : ''}
    Return the result as a JSON array.
  `;

  const stateSearchResultSchema = {
    type: Type.OBJECT,
    properties: {
      stateName: { type: Type.STRING },
      administrativeAreasCount: { type: Type.INTEGER, description: 'Approximate count of cities, towns, counties, etc.' },
      population: { type: Type.STRING, description: 'Estimated population as a formatted string, e.g., "1.2 Million" or "250,000"' },
    },
    required: ['stateName', 'administrativeAreasCount', 'population'],
  };

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: stateSearchResultSchema,
        },
      },
    });

    return parseJsonResponse<StateSearchResult[]>(response.text);
  } catch (error) {
    console.error("Error finding states:", error);
    throw new Error("Failed to fetch state data from the AI service.");
  }
}

/**
 * Finds cities within a given state using the Gemini API.
 * @param formState The search criteria from the city search form.
 * @returns A promise that resolves to an array of city search results.
 */
export async function findCities(formState: CitySearchFormState): Promise<CitySearchResult[]> {
  const { stateName, resultsLimit, userQuery } = formState;

  const prompt = `
    List the top ${resultsLimit} largest cities in ${stateName}.
    For each city, provide its name and estimated population.
    ${userQuery ? `Consider the following user query: "${userQuery}".` : ''}
    Return the result as a JSON array.
  `;

  const citySearchResultSchema = {
    type: Type.OBJECT,
    properties: {
      cityName: { type: Type.STRING },
      population: { type: Type.STRING, description: 'Estimated population as a formatted string, e.g., "1.2 Million" or "250,000"' },
    },
    required: ['cityName', 'population'],
  };

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: citySearchResultSchema,
        },
      },
    });

    return parseJsonResponse<CitySearchResult[]>(response.text);
  } catch (error) {
    console.error("Error finding cities:", error);
    throw new Error("Failed to fetch city data from the AI service.");
  }
}

/**
 * Finds businesses based on a search query and location using the Gemini API with Google Maps grounding.
 * @param formState The search criteria from the business search form.
 * @returns A promise that resolves to an object containing the structured business list and the full API result.
 */
export async function findBusinesses(formState: BusinessSearchFormState): Promise<{ businessList: BusinessSearchResult[], apiResult: ApiResult }> {
  const {
    searchQuery,
    locationQuery,
    minRating,
    minReviews,
    businessType,
  } = formState;

  const businessTypeClause = businessType !== 'Any' ? `Business Type: '${businessType}'.` : 'Business Type: Any.';
  const minRatingClause = minRating > 0 ? `Minimum Rating: ${minRating}.` : 'Minimum Rating: None.';
  const minReviewsClause = minReviews > 0 ? `Minimum Reviews: ${minReviews}.` : 'Minimum Reviews: None.';

  const prompt = `
    **MANDATORY INSTRUCTIONS**
    1.  Your ONLY goal is to find businesses in **${locationQuery}** using the Google Maps tool that **DO NOT HAVE A WEBSITE**.
    2.  This is the most critical rule. If a business profile on Google Maps has a website link, you **MUST DISCARD IT**. No exceptions.
    3.  The user is looking for businesses that are: "${searchQuery}".
    4.  Additionally, apply these filters:
        ${businessTypeClause}
        ${minRatingClause}
        ${minReviewsClause}
    5.  You MUST return your findings in a specific format: First, a brief, one-sentence summary of the search you performed. Second, a JSON array of the results inside a markdown code block.
    6.  The JSON object for each business **MUST** have a field \`"has_website": false\`. It **MUST** also include \`latitude\` and \`longitude\` for mapping. This is a strict requirement.
    7.  If you find no businesses that strictly meet all these criteria, you **MUST** return an empty JSON array \`[]\`.

    **RESPONSE FORMAT EXAMPLE**

    I searched Google Maps for businesses in ${locationQuery} without a website that match your criteria.

    \`\`\`json
    [
      {
        "name": "Business Name",
        "address": "Full Address",
        "phone": "Phone Number",
        "rating": 4.5,
        "total_reviews": 132,
        "google_maps_url": "https://maps.google.com/?cid=...",
        "has_website": false,
        "latitude": 34.0522,
        "longitude": -118.2437
      }
    ]
    \`\`\`
  `;
  
  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
      },
    });
    
    const text = response.text;
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[] || [];

    const apiResult: ApiResult = {
      text,
      sources,
    };
    
    const businessList = parseJsonResponse<BusinessSearchResult[]>(text);

    return { businessList, apiResult };
  } catch (error) {
    console.error("Error finding businesses:", error);
    throw new Error("Failed to fetch business data from the AI service.");
  }
}