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
  const blocks = fileContent.split('--------------------------------------------------');

  for (const block of blocks) {
    if (block.trim() === '') continue;

    const promptMatch = block.match(/PROMPT:\s*([\s\S]*?)RESPONSE:/);
    if (promptMatch) {
      const prompt = promptMatch[1].trim().toLowerCase();
      // Split the block at the first occurrence of "RESPONSE:" and take the second part.
      const responseContent = block.split(/RESPONSE:/)[1];
      if (responseContent) {
        const response = responseContent.trim();
        if (prompt) {
          responses.set(prompt, response);
        }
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
