'use server';

import fs from 'fs/promises';
import path from 'path';

const ERROR_RESPONSE = "This is a demo. Please try one of the example prompts.";

async function artificialDelay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function parseResponsesFile(): Promise<Map<string, string>> {
  const filePath = path.join(process.cwd(), 'src', 'app', 'chat', 'example_chatbot_responses.txt');
  const fileContent = await fs.readFile(filePath, 'utf-8');
  
  const responses = new Map<string, string>();
  const blocks = fileContent.split('--------------------------------------------------').slice(0, -1);

  for (const block of blocks) {
    const promptMatch = block.match(/PROMPT:\s*([\s\S]*?)\s*RESPONSE:/);
    const responseMatch = block.match(/RESPONSE:\s*([\s\S]*)/);
    
    if (promptMatch && responseMatch) {
      const prompt = promptMatch[1].trim().toLowerCase();
      // The fix is here: ensuring the response is trimmed correctly after the label.
      const response = responseMatch[1].trim();
      if (prompt) {
        responses.set(prompt, response);
      }
    }
  }
  
  return responses;
}

export async function getAiChatResponse(prompt: string): Promise<string> {
  try {
    await artificialDelay(2500); // Add a 2.5-second delay
    const responses = await parseResponsesFile();
    const normalizedPrompt = prompt.trim().toLowerCase();

    if (responses.has(normalizedPrompt)) {
      return responses.get(normalizedPrompt)!;
    } else {
      return ERROR_RESPONSE;
    }
  } catch (error) {
    console.error('Error reading or parsing example responses:', error);
    return "Sorry, I encountered an internal error reading the demo data.";
  }
}
