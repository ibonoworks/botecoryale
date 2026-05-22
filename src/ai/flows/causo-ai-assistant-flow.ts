'use server';
/**
 * @fileOverview An AI assistant to help players generate creative and funny 'Causos' (tall tales) for the game 'Trapaça & Sabor'.
 *
 * - generateCauso - A function that handles the Causo generation process.
 * - GenerateCausoInput - The input type for the generateCauso function.
 * - GenerateCausoOutput - The return type for the generateCauso function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCausoInputSchema = z.object({
  animalName: z
    .string()
    .describe('The name of the animal card the player is playing or bluffing.'),
  isBluffing: z
    .boolean()
    .describe(
      'Whether the player is bluffing with the card (true) or playing it truthfully (false).'
    ),
});
export type GenerateCausoInput = z.infer<typeof GenerateCausoInputSchema>;

const GenerateCausoOutputSchema = z.object({
  causo: z.string().describe('A creative and funny tall tale (Causo) for the animal card.'),
});
export type GenerateCausoOutput = z.infer<typeof GenerateCausoOutputSchema>;

export async function generateCauso(input: GenerateCausoInput): Promise<GenerateCausoOutput> {
  return generateCausoFlow(input);
}

const causoPrompt = ai.definePrompt({
  name: 'causoPrompt',
  input: {schema: GenerateCausoInputSchema},
  output: {schema: GenerateCausoOutputSchema},
  prompt: `You are a mischievous storyteller, skilled at crafting short, funny, and engaging 'Causos' (tall tales) for a Brazilian pub card game called 'Trapaça & Sabor'. Players declare an animal card and tell a Causo, which might be a bluff.

Your task is to generate a creative and amusing Causo based on the provided animal card and whether the player is bluffing.

- If the player is bluffing, the Causo should subtly hint at deception or be absurdly unbelievable.
- If the player is playing truthfully, the Causo should reflect the animal's characteristic in a witty and lighthearted way, fitting the pub game atmosphere.

The Causo should be brief (1-2 sentences) and capture the spirit of a pub tale. Focus on making it funny and suitable for role-playing.

Animal: {{{animalName}}}
Bluffing: {{{isBluffing}}}`,
});

const generateCausoFlow = ai.defineFlow(
  {
    name: 'generateCausoFlow',
    inputSchema: GenerateCausoInputSchema,
    outputSchema: GenerateCausoOutputSchema,
  },
  async input => {
    const {output} = await causoPrompt(input);
    return output!;
  }
);
