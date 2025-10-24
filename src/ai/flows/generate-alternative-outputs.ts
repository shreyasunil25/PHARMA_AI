'use server';

/**
 * @fileOverview This flow generates alternative response outputs for a given prompt.
 *
 * - generateAlternativeOutputs - A function that generates alternative response outputs.
 * - GenerateAlternativeOutputsInput - The input type for the generateAlternativeOutputs function.
 * - GenerateAlternativeOutputsOutput - The return type for the generateAlternativeOutputs function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAlternativeOutputsInputSchema = z.object({
  prompt: z.string().describe('The user prompt to generate alternative outputs for.'),
  numOutputs: z
    .number()
    .min(1)
    .max(5)
    .default(3)
    .describe('The number of alternative outputs to generate.'),
});
export type GenerateAlternativeOutputsInput = z.infer<
  typeof GenerateAlternativeOutputsInputSchema
>;

const GenerateAlternativeOutputsOutputSchema = z.object({
  alternatives: z.array(z.string()).describe('An array of alternative response outputs.'),
});
export type GenerateAlternativeOutputsOutput = z.infer<
  typeof GenerateAlternativeOutputsOutputSchema
>;

export async function generateAlternativeOutputs(
  input: GenerateAlternativeOutputsInput
): Promise<GenerateAlternativeOutputsOutput> {
  return generateAlternativeOutputsFlow(input);
}

const generateAlternativeOutputsPrompt = ai.definePrompt({
  name: 'generateAlternativeOutputsPrompt',
  input: {schema: GenerateAlternativeOutputsInputSchema},
  output: {schema: GenerateAlternativeOutputsOutputSchema},
  prompt: `You are an AI assistant. The user has provided the following prompt:

  "{{prompt}}"

  Generate {{numOutputs}} alternative, short, and actionable follow-up questions or prompts based on the original one. Each suggestion should be unique and concise (a few words). Return the suggestions as a JSON array of strings under the "alternatives" key.`,
});

const generateAlternativeOutputsFlow = ai.defineFlow(
  {
    name: 'generateAlternativeOutputsFlow',
    inputSchema: GenerateAlternativeOutputsInputSchema,
    outputSchema: GenerateAlternativeOutputsOutputSchema,
  },
  async input => {
    const {output} = await generateAlternativeOutputsPrompt(input);
    return output!;
  }
);
