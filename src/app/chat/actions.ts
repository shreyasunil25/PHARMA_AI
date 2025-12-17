'use server';

import fs from 'fs/promises';
import path from 'path';

export type AIResponse = {
  molecule: string;
  market: Record<string, any>;
  trade: Record<string, any>;
  patents: Record<string, any>;
  clinical: Record<string, any>;
};

const ERROR_RESPONSE: AIResponse = {
  molecule: "This is a demo. Please try one of the example prompts.",
  market: {},
  trade: {},
  patents: {},
  clinical: {},
};

async function parseResponsesFile(): Promise<Map<string, AIResponse>> {
  const filePath = path.join(process.cwd(), 'src', 'app', 'chat', 'example_chatbot_responses.txt');
  const fileContent = await fs.readFile(filePath, 'utf-8');
  
  const responses = new Map<string, AIResponse>();
  const blocks = fileContent.split('PROMPT:').slice(1);

  for (const block of blocks) {
    const parts = block.split('RESPONSE:');
    if (parts.length === 2) {
      const prompt = parts[0].trim().toLowerCase();
      try {
        const responseJson = JSON.parse(parts[1].trim());
        responses.set(prompt, responseJson);
      } catch (error) {
        console.error('Failed to parse JSON for prompt:', prompt, error);
      }
    }
  }
  
  return responses;
}

export async function getAiChatResponse(prompt: string): Promise<AIResponse> {
  try {
    const responses = await parseResponsesFile();
    const normalizedPrompt = prompt.trim().toLowerCase();

    if (responses.has(normalizedPrompt)) {
      return responses.get(normalizedPrompt)!;
    } else {
      return ERROR_RESPONSE;
    }
  } catch (error) {
    console.error('Error reading or parsing example responses:', error);
    return {
      molecule: "Sorry, I encountered an internal error reading the demo data.",
      market: {},
      trade: {},
      patents: {},
      clinical: {},
    };
  }
}
