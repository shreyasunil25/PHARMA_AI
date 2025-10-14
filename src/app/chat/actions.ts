'use server';

import { generateResponse } from '@/ai/flows/generate-response';
import { displaySourcesForResponse } from '@/ai/flows/display-sources-for-response';
import { generateAlternativeOutputs } from '@/ai/flows/generate-alternative-outputs';

export type AIResponse = {
  response: string;
  sources: { title: string; url: string }[];
  alternatives: string[];
};

export async function getAiChatResponse(prompt: string): Promise<AIResponse> {
  try {
    const mainResponse = await generateResponse({ prompt });

    const [sourcesResult, alternativesResult] = await Promise.all([
      displaySourcesForResponse({ response: mainResponse.response }),
      generateAlternativeOutputs({ prompt, numOutputs: 3 }),
    ]);

    return {
      response: mainResponse.response,
      sources: sourcesResult.sources,
      alternatives: alternativesResult.alternatives,
    };
  } catch (error) {
    console.error('Error getting AI response:', error);
    return {
      response: 'Sorry, I encountered an error. Please try again.',
      sources: [],
      alternatives: [],
    };
  }
}
