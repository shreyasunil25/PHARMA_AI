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

    const promptHeader = 'PROMPT:';
    const responseHeader = 'RESPONSE:';

    const promptStartIndex = block.indexOf(promptHeader);
    const responseStartIndex = block.indexOf(responseHeader);

    if (promptStartIndex !== -1 && responseStartIndex !== -1) {
      const prompt = block.substring(promptStartIndex + promptHeader.length, responseStartIndex).trim().toLowerCase();
      const response = block.substring(responseStartIndex + responseHeader.length).trim();
      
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
