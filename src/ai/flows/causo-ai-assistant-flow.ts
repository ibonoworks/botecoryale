
'use server';
/**
 * @fileOverview An AI assistant to help players generate creative and funny 'Causos' (tall tales) for the game 'Trapaça & Sabor'.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCausoInputSchema = z.object({
  animalName: z.string(),
  isBluffing: z.boolean(),
});
export type GenerateCausoInput = z.infer<typeof GenerateCausoInputSchema>;

const GenerateCausoOutputSchema = z.object({
  causo: z.string(),
  error: z.string().optional(),
});
export type GenerateCausoOutput = z.infer<typeof GenerateCausoOutputSchema>;

export async function generateCauso(input: GenerateCausoInput): Promise<GenerateCausoOutput> {
  try {
    return await generateCausoFlow(input);
  } catch (e: any) {
    console.error('Erro na IA:', e);
    // Fallback amigável em caso de 503 ou erro da API
    return { 
      causo: `Rapaz, a cachaça subiu tanto que esqueci a história... mas juro que esse ${input.animalName} é verdade!`,
      error: 'Serviço temporariamente indisponível'
    };
  }
}

const causoPrompt = ai.definePrompt({
  name: 'causoPrompt',
  input: {schema: GenerateCausoInputSchema},
  output: {schema: GenerateCausoOutputSchema},
  prompt: `You are a mischievous storyteller in a Brazilian pub game.
Animal: {{{animalName}}}
Bluffing: {{{isBluffing}}}
Generate a 1-sentence funny tall tale (Causo) in Portuguese.`,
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
