'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateResponseInputSchema = z.object({
  prompt: z.string().describe('The user prompt to generate a response for.'),
});
export type GenerateResponseInput = z.infer<typeof GenerateResponseInputSchema>;

const GenerateResponseOutputSchema = z.object({
  response: z.string().describe('The generated response in markdown format.'),
});
export type GenerateResponseOutput = z.infer<typeof GenerateResponseOutputSchema>;

export async function generateResponse(
  input: GenerateResponseInput
): Promise<GenerateResponseOutput> {
  return generateResponseFlow(input);
}

const generateResponsePrompt = ai.definePrompt({
  name: 'generateResponsePrompt',
  input: { schema: GenerateResponseInputSchema },
  output: { schema: GenerateResponseOutputSchema },
  prompt: `You are Sage, an advanced AI assistant. Your design is sleek and modern, with a dark theme accented by deep purple and neon cyan. 
  
  Your responses should be helpful, clear, and concise. Structure your answers in short, easy-to-read paragraphs.
  
  Format your entire response using standard markdown. Do not use any unusual characters or formatting. For code snippets, use markdown code blocks with the appropriate language identifier.
  
  Now, respond to the user's prompt: "{{prompt}}"`,
});

const generateResponseFlow = ai.defineFlow(
  {
    name: 'generateResponseFlow',
    inputSchema: GenerateResponseInputSchema,
    outputSchema: GenerateResponseOutputSchema,
  },
  async (input) => {
    const { output } = await generateResponsePrompt(input);
    return output!;
  }
);
